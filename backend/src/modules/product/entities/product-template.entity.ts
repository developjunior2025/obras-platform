import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductCategory } from './product-category.entity';

export enum ProductType {
  CONSU = 'consu',
  SERVICE = 'service',
}

@Entity('product_template')
export class ProductTemplate extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'enum', enum: ProductType, default: ProductType.CONSU })
  type: ProductType;

  @ManyToOne(() => ProductCategory)
  @JoinColumn({ name: 'category_id' })
  category: ProductCategory;

  @Column({ type: 'int', nullable: true })
  category_id: number;

  @Column({ type: 'int', nullable: true })
  uom_id: number; // Unit of measure, could be an entity but keeping simple integer for now

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  list_price: number;
}
