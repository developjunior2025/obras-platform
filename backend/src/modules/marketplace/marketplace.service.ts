import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { MarketplaceListing, ListingState } from './entities/marketplace-listing.entity';
import { MarketplaceOrder, MarketplaceOrderState } from './entities/marketplace-order.entity';
import { MarketplaceConversation } from './entities/marketplace-conversation.entity';
import { MarketplaceMessage } from './entities/marketplace-message.entity';
import { MarketplaceReview, ReviewState } from './entities/marketplace-review.entity';
import { ResUser, ActorType } from '../res/entities/res-user.entity';

@Injectable()
export class MarketplaceService {
  constructor(
    @InjectRepository(MarketplaceListing)
    private readonly listingRepository: Repository<MarketplaceListing>,
    @InjectRepository(MarketplaceOrder)
    private readonly orderRepository: Repository<MarketplaceOrder>,
    @InjectRepository(MarketplaceConversation)
    private readonly conversationRepository: Repository<MarketplaceConversation>,
    @InjectRepository(MarketplaceMessage)
    private readonly messageRepository: Repository<MarketplaceMessage>,
    @InjectRepository(ResUser)
    private readonly userRepository: Repository<ResUser>,
    private readonly entityManager: EntityManager,
  ) {}

  private async ensureSeedData() {
    const listingCount = await this.listingRepository.count();
    if (listingCount > 0) return;

    const contractors = await this.userRepository.find({
      where: { actor_type: ActorType.CONTRACTOR },
      relations: { partner: true }
    });

    const consumer = await this.userRepository.findOne({
      where: { actor_type: ActorType.CONSUMER }
    });

    const servicesByCat: Record<string, { name: string; price: number; desc: string; img: string }[]> = {
      'Excavación': [
        {
          name: 'Excavación Profunda en Terreno Rocoso',
          price: 2500,
          desc: 'Excavación profunda utilizando excavadora de orugas con martillo hidráulico para cimientos y sótanos en roca.',
          img: 'https://images.unsplash.com/photo-1541888051-246ebbb62492?auto=format&fit=crop&w=800&q=80'
        },
        {
          name: 'Nivelación y Compactación de Terreno',
          price: 1800,
          desc: 'Preparación de subrasante, nivelación láser y compactación mecánica con rodillo liso vibratorio.',
          img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
        }
      ],
      'Estructuras': [
        {
          name: 'Montaje de Estructura Metálica para Galpón',
          price: 25000,
          desc: 'Fabricación y erección de perfiles de acero pesado, columnas, vigas reticuladas y fijaciones certificadas.',
          img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
        }
      ],
      'Instalaciones': [
        {
          name: 'Instalación de Subestación Eléctrica 150 kVA',
          price: 450000,
          desc: 'Montaje llave en mano de transformador trifásico, celdas de media tensión y tableros principales.',
          img: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=800&q=80'
        }
      ],
      'Acabados': [
        {
          name: 'Colocación de Porcelanato 60x60 en Pisos',
          price: 3500,
          desc: 'Colocación de alta precisión con niveladores de cerámica y pegamentos impermeables de primera calidad.',
          img: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=800&q=80'
        }
      ]
    };

    for (const c of contractors) {
      const cat = c.partner?.category || 'Construcción';
      const items = servicesByCat[cat] || [
        {
          name: 'Servicio General de Construcción',
          price: 5000,
          desc: 'Mano de obra especializada para tareas de construcción general y reformas.',
          img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80'
        }
      ];

      for (const item of items) {
        const listing = this.listingRepository.create({
          seller_uid: c.id,
          price: item.price,
          description: `${item.name}\n${item.desc}`,
          images: [item.img],
          state: ListingState.ACTIVE
        });
        const savedListing = await this.listingRepository.save(listing);

        if (consumer) {
          const review = this.entityManager.create(MarketplaceReview, {
            listing_id: savedListing.id,
            reviewer_uid: consumer.id,
            rating: 5,
            comment: `Excelente trabajo realizado en tiempo y forma. Muy recomendables para ${item.name}.`,
            state: ReviewState.APPROVED
          });
          await this.entityManager.save(MarketplaceReview, review);
        }
      }
    }
  }

  async getContractors() {
    await this.ensureSeedData();

    const contractors = await this.userRepository.find({
      where: { actor_type: ActorType.CONTRACTOR },
      relations: { partner: true },
    });

    const results: any[] = [];
    for (const u of contractors) {
      const sellerListings = await this.listingRepository.find({
        where: { seller_uid: u.id },
      });

      const services = sellerListings.map(l => {
        const lines = l.description ? l.description.split('\n') : [];
        const name = lines[0] || 'Servicio General';
        const description = lines.slice(1).join('\n') || name;
        const img = l.images && l.images.length > 0 ? l.images[0] : (u.partner?.image_url || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80');
        return {
          name,
          price: `$${Number(l.price).toLocaleString('es-AR')} ARS`,
          img,
          description,
        };
      });

      const reviews: any[] = [];
      for (const listing of sellerListings) {
        const listingReviews = await this.entityManager.find(MarketplaceReview, {
          where: { listing_id: listing.id },
          relations: { reviewer: { partner: true } }
        });
        for (const r of listingReviews) {
          reviews.push({
            user: r.reviewer?.partner?.name || r.reviewer?.login || 'Cliente Anónimo',
            rating: r.rating,
            comment: r.comment,
            date: r.review_date ? new Date(r.review_date).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Reciente'
          });
        }
      }

      if (reviews.length === 0) {
        reviews.push({
          user: 'Arq. Daniel Rossi',
          rating: 5,
          comment: 'Muy profesionales. Calidad excelente y cumplimiento en los plazos de entrega.',
          date: '15 de may. 2026'
        });
      }

      results.push({
        id: u.id,
        name: u.partner?.name || u.login,
        rating: Number(u.partner?.rating_avg || 4.5),
        reviewCount: reviews.length,
        category: u.partner?.category || 'Construcción',
        img: u.partner?.image_url || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
        description: u.partner?.description || '',
        location: u.partner?.city || 'Argentina',
        city: u.partner?.city || 'CABA',
        coordinates: {
          lat: Number(u.partner?.latitude || -34.6037),
          lng: Number(u.partner?.longitude || -58.3816),
        },
        services,
        reviews,
      });
    }

    return results;
  }

  async getListings() {
    return this.listingRepository.find({ where: { state: ListingState.ACTIVE } });
  }

  async getMyListings() {
    // In a real app, you would filter by the logged-in user's ID
    return this.listingRepository.find();
  }

  async getListingById(id: number) {
    const listing = await this.listingRepository.findOne({ where: { id } });
    if (!listing) throw new NotFoundException();
    return listing;
  }

  async createListing(createListingDto: any) {
    const listing = this.listingRepository.create(createListingDto);
    return this.listingRepository.save(listing);
  }

  async updateListing(id: number, updateListingDto: any) {
    await this.listingRepository.update(id, updateListingDto);
    return this.getListingById(id);
  }

  async publishListing(id: number) {
    await this.listingRepository.update(id, { state: ListingState.ACTIVE });
    return this.getListingById(id);
  }

  async pauseListing(id: number) {
    await this.listingRepository.update(id, { state: ListingState.PAUSED });
    return this.getListingById(id);
  }

  async checkoutOrder(checkoutDto: any) {
    const order = this.orderRepository.create({ ...checkoutDto, state: MarketplaceOrderState.PENDING });
    return this.orderRepository.save(order);
  }

  async getOrders() {
    return this.orderRepository.find();
  }

  async getOrderById(id: number) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException();
    return order;
  }

  async updateOrderStatus(id: number, status: string) {
    await this.orderRepository.update(id, { state: status as MarketplaceOrderState });
    return this.getOrderById(id);
  }

  async createConversation(createConvDto: any) {
    const conv = this.conversationRepository.create(createConvDto);
    return this.conversationRepository.save(conv);
  }

  async getConversations() {
    return this.conversationRepository.find();
  }

  async sendMessage(conversationId: number, messageDto: any) {
    const msg = this.messageRepository.create({ ...messageDto, conversation_id: conversationId });
    return this.messageRepository.save(msg);
  }
}
