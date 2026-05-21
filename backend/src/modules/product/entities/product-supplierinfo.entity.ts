import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductTemplate } from './product-template.entity';
import { ResPartner } from '../../res/entities/res-partner.entity';

@Entity('product_supplierinfo')
export class ProductSupplierInfo extends BaseEntity {
  @ManyToOne(() => ProductTemplate)
  @JoinColumn({ name: 'product_id' })
  product: ProductTemplate;

  @Column({ type: 'int', nullable: true })
  product_id: number;

  @ManyToOne(() => ResPartner)
  @JoinColumn({ name: 'partner_id' })
  partner: ResPartner;

  @Column({ type: 'int', nullable: true })
  partner_id: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'int', default: 0 })
  delay_days: number;
}
