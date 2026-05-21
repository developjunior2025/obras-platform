import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { MarketplaceListing } from './marketplace-listing.entity';
import { ResUser } from '../../res/entities/res-user.entity';

export enum MarketplaceOrderState {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

@Entity('marketplace_order')
export class MarketplaceOrder extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @ManyToOne(() => MarketplaceListing)
  @JoinColumn({ name: 'listing_id' })
  listing: MarketplaceListing;

  @Column({ type: 'int', nullable: true })
  listing_id: number;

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

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amount_total: number;

  @Column({ type: 'enum', enum: MarketplaceOrderState, default: MarketplaceOrderState.PENDING })
  state: MarketplaceOrderState;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  commission_pct: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  commission_amount: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  order_date: Date;
}
