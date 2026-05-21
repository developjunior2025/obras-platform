import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { PurchaseRequisition } from './purchase-requisition.entity';
import { ProductTemplate } from '../../product/entities/product-template.entity';

@Entity('purchase_requisition_line')
export class PurchaseRequisitionLine extends BaseEntity {
  @ManyToOne(() => PurchaseRequisition)
  @JoinColumn({ name: 'requisition_id' })
  requisition: PurchaseRequisition;

  @Column({ type: 'int', nullable: true })
  requisition_id: number;

  @ManyToOne(() => ProductTemplate)
  @JoinColumn({ name: 'product_id' })
  product: ProductTemplate;

  @Column({ type: 'int', nullable: true })
  product_id: number;

  @Column({ type: 'decimal', precision: 15, scale: 4, default: 0 })
  quantity: number;
}
