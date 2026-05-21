import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ResUser } from '../../res/entities/res-user.entity';
import { MarketplaceListing } from './marketplace-listing.entity';

@Entity('marketplace_conversation')
export class MarketplaceConversation extends BaseEntity {
  @ManyToOne(() => ResUser)
  @JoinColumn({ name: 'buyer_uid' })
  buyer: ResUser;

  @Column({ type: 'int', nullable: true })
  buyer_uid: number;

  @ManyToOne(() => ResUser)
  @JoinColumn({ name: 'seller_uid' })
  seller: ResUser;

  @Column({ type: 'int', nullable: true })
  seller_uid: number;

  @ManyToOne(() => MarketplaceListing)
  @JoinColumn({ name: 'listing_id' })
  listing: MarketplaceListing;

  @Column({ type: 'int', nullable: true })
  listing_id: number;
}
