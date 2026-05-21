import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { MarketplaceListing } from './marketplace-listing.entity';
import { ResUser } from '../../res/entities/res-user.entity';

export enum ReviewState {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Entity('marketplace_review')
export class MarketplaceReview extends BaseEntity {
  @ManyToOne(() => MarketplaceListing)
  @JoinColumn({ name: 'listing_id' })
  listing: MarketplaceListing;

  @Column({ type: 'int', nullable: true })
  listing_id: number;

  @ManyToOne(() => ResUser)
  @JoinColumn({ name: 'reviewer_uid' })
  reviewer: ResUser;

  @Column({ type: 'int', nullable: true })
  reviewer_uid: number;

  @Column({ type: 'int', default: 5 })
  rating: number; // 1 to 5

  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ type: 'enum', enum: ReviewState, default: ReviewState.PENDING })
  state: ReviewState;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  review_date: Date;
}
