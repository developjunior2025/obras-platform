import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductAttribute } from './product-attribute.entity';

@Entity('product_attribute_value')
export class ProductAttributeValue extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @ManyToOne(() => ProductAttribute)
  @JoinColumn({ name: 'attribute_id' })
  attribute: ProductAttribute;

  @Column({ type: 'int', nullable: true })
  attribute_id: number;
}
