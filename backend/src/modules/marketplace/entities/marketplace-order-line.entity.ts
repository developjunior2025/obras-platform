import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { MarketplaceOrder } from './marketplace-order.entity';
import { MarketplaceListing } from './marketplace-listing.entity';

@Entity('marketplace_order_line')
export class MarketplaceOrderLine extends BaseEntity {
  @ManyToOne(() => MarketplaceOrder)
  @JoinColumn({ name: 'order_id' })
  order: MarketplaceOrder;

  @Column({ type: 'int', nullable: true })
  order_id: number;

  @ManyToOne(() => MarketplaceListing)
  @JoinColumn({ name: 'listing_id' })
  listing: MarketplaceListing;

  @Column({ type: 'int', nullable: true })
  listing_id: number;

  @Column({ type: 'decimal', precision: 15, scale: 4, default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  price_unit: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  subtotal: number;
}
