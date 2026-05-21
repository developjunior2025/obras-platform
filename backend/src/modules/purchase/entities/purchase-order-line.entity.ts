import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { PurchaseOrder } from './purchase-order.entity';
import { ProductTemplate } from '../../product/entities/product-template.entity';

@Entity('purchase_order_line')
export class PurchaseOrderLine extends BaseEntity {
  @ManyToOne(() => PurchaseOrder)
  @JoinColumn({ name: 'order_id' })
  order: PurchaseOrder;

  @Column({ type: 'int', nullable: true })
  order_id: number;

  @ManyToOne(() => ProductTemplate)
  @JoinColumn({ name: 'product_id' })
  product: ProductTemplate;

  @Column({ type: 'int', nullable: true })
  product_id: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  price_unit: number;

  @Column({ type: 'decimal', precision: 15, scale: 4, default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  price_subtotal: number;
}
