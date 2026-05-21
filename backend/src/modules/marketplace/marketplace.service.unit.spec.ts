import { Repository } from 'typeorm';
import { MarketplaceService } from '../marketplace/marketplace.service';
import { MarketplaceListing, ListingState } from '../marketplace/entities/marketplace-listing.entity';
import { MarketplaceOrder } from '../marketplace/entities/marketplace-order.entity';
import { MarketplaceConversation } from '../marketplace/entities/marketplace-conversation.entity';
import { MarketplaceMessage } from '../marketplace/entities/marketplace-message.entity';
import { NotFoundException } from '@nestjs/common';

describe('MarketplaceService (unit)', () => {
  let service: MarketplaceService;
  let listingRepo: Partial<Repository<MarketplaceListing>>;
  let orderRepo: Partial<Repository<MarketplaceOrder>>;

  beforeEach(() => {
    listingRepo = {
      find: jest.fn().mockResolvedValue([{ id: 1, state: ListingState.ACTIVE }]),
      findOne: jest.fn().mockResolvedValue({ id: 1, state: ListingState.ACTIVE }),
      create: jest.fn().mockReturnValue({ id: 1 }),
      save: jest.fn().mockResolvedValue({ id: 1 }),
      update: jest.fn().mockResolvedValue({}),
    };
    orderRepo = {
      find: jest.fn().mockResolvedValue([]),
      findOne: jest.fn().mockResolvedValue({ id: 1 }),
      create: jest.fn().mockReturnValue({}),
      save: jest.fn().mockResolvedValue({ id: 1 }),
      update: jest.fn().mockResolvedValue({}),
    };

    service = new MarketplaceService(
      listingRepo as Repository<MarketplaceListing>,
      orderRepo as Repository<MarketplaceOrder>,
      {} as Repository<MarketplaceConversation>,
      {} as Repository<MarketplaceMessage>,
      {} as any, // ResUser repository
      {} as any, // EntityManager
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('getListings should only return ACTIVE listings', async () => {
    await service.getListings();
    expect(listingRepo.find).toHaveBeenCalledWith({ where: { state: ListingState.ACTIVE } });
  });

  it('getListingById should throw NotFoundException when not found', async () => {
    (listingRepo.findOne as jest.Mock).mockResolvedValueOnce(null);
    await expect(service.getListingById(999)).rejects.toThrow(NotFoundException);
  });

  it('publishListing should set state to ACTIVE', async () => {
    await service.publishListing(1);
    expect(listingRepo.update).toHaveBeenCalledWith(1, { state: ListingState.ACTIVE });
  });

  it('pauseListing should set state to PAUSED', async () => {
    await service.pauseListing(1);
    expect(listingRepo.update).toHaveBeenCalledWith(1, { state: ListingState.PAUSED });
  });
});
