import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductTemplate } from './product-template.entity';

@Entity('product_product')
export class ProductProduct extends BaseEntity {
  @ManyToOne(() => ProductTemplate)
  @JoinColumn({ name: 'product_tmpl_id' })
  product_tmpl: ProductTemplate;

  @Column({ type: 'int', nullable: true })
  product_tmpl_id: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  default_code: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  standard_price: number;
}
