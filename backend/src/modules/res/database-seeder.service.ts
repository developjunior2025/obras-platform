import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ResUser, ActorType } from './entities/res-user.entity';
import { ResPartner } from './entities/res-partner.entity';

@Injectable()
export class DatabaseSeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(DatabaseSeederService.name);

  constructor(
    @InjectRepository(ResUser)
    private readonly userRepository: Repository<ResUser>,
    @InjectRepository(ResPartner)
    private readonly partnerRepository: Repository<ResPartner>,
  ) {}

  async onApplicationBootstrap() {
    this.logger.log('Checking database and seeding default users...');
    try {
      await this.seedUsers();
    } catch (error) {
      this.logger.error('Failed to seed default users:', error);
    }
  }

  private async seedUsers() {
    const defaultUsers = [
      {
        login: 'admin@obras.com',
        name: 'Administrador de Prueba',
        password: 'Admin1234!',
        actor_type: ActorType.ADMINISTRATOR,
        is_company: false,
        city: 'CDMX',
        rating_avg: 5.0,
        review_count: 0,
        category: 'Admin',
        image_url: undefined,
        latitude: 19.4326,
        longitude: -99.1332,
        description: 'Administrador de la plataforma.',
      },
      {
        login: 'contractor@obras.com',
        name: 'Excavaciones & Cimentaciones del Norte',
        password: 'Contractor1234!',
        actor_type: ActorType.CONTRACTOR,
        is_company: true,
        city: 'Monterrey',
        rating_avg: 4.9,
        review_count: 18,
        category: 'Excavación',
        image_url: 'https://images.unsplash.com/photo-1541888051-246ebbb62492?auto=format&fit=crop&w=800&q=80',
        latitude: 25.6866,
        longitude: -100.3161,
        description: 'Especialistas en movimiento de tierras, excavaciones profundas, nivelación de terrenos y cimentaciones de concreto armado para proyectos residenciales y comerciales.',
      },
      {
        login: 'contractor2@obras.com',
        name: 'Estructuras Metálicas Alfa',
        password: 'Contractor1234!',
        actor_type: ActorType.CONTRACTOR,
        is_company: true,
        city: 'Querétaro',
        rating_avg: 4.8,
        review_count: 12,
        category: 'Estructuras',
        image_url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
        latitude: 20.5888,
        longitude: -100.3899,
        description: 'Diseño, fabricación y montaje de naves industriales, estructuras de acero para edificios de varios niveles, techumbres y herrería pesada estructurada.',
      },
      {
        login: 'contractor3@obras.com',
        name: 'Instalaciones Eléctricas Industriales Pro',
        password: 'Contractor1234!',
        actor_type: ActorType.CONTRACTOR,
        is_company: true,
        city: 'Guadalajara',
        rating_avg: 4.7,
        review_count: 9,
        category: 'Instalaciones',
        image_url: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=800&q=80',
        latitude: 20.6719,
        longitude: -103.3496,
        description: 'Instalaciones eléctricas residenciales, comerciales e industriales en alta y baja tensión. Subestaciones, cableados estructurados y sistemas de tierras físicas.',
      },
      {
        login: 'contractor4@obras.com',
        name: 'Acabados y Pintura Express',
        password: 'Contractor1234!',
        actor_type: ActorType.CONTRACTOR,
        is_company: true,
        city: 'CDMX',
        rating_avg: 4.6,
        review_count: 15,
        category: 'Acabados',
        image_url: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=800&q=80',
        latitude: 19.4326,
        longitude: -99.1332,
        description: 'Acabados de lujo, colocación de pisos cerámicos y porcelanatos, yeso, tablaroca, plafones de diseño y aplicación de pintura vinílica e impermeabilizante.',
      },
      {
        login: 'consumer@obras.com',
        name: 'Cliente de Prueba',
        password: 'Consumer1234!',
        actor_type: ActorType.CONSUMER,
        is_company: false,
        city: 'CDMX',
        rating_avg: 5.0,
        review_count: 0,
        category: 'Cliente',
        image_url: undefined,
        latitude: 19.4326,
        longitude: -99.1332,
        description: 'Cliente del marketplace.',
        vat: '20-30456789-2',
      },
    ];

    for (const userData of defaultUsers) {
      const existingUser = await this.userRepository.findOne({
        where: { login: userData.login },
      });

      if (!existingUser) {
        this.logger.log(`Seeding user: ${userData.login} (${userData.actor_type})`);
        
        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(userData.password, salt);

        // Create partner first
        const partner = this.partnerRepository.create({
          name: userData.name,
          email: userData.login,
          is_company: userData.is_company,
          city: userData.city,
          rating_avg: userData.rating_avg,
          review_count: userData.review_count,
          category: userData.category,
          image_url: userData.image_url,
          latitude: userData.latitude,
          longitude: userData.longitude,
          description: userData.description,
          vat: (userData as any).vat,
        });
        await this.partnerRepository.save(partner);

        // Create user
        const user = this.userRepository.create({
          login: userData.login,
          password: hashedPassword,
          actor_type: userData.actor_type,
          partner,
        });
        await this.userRepository.save(user);
      }
    }
    this.logger.log('Database checking and seeding completed.');
  }
}
