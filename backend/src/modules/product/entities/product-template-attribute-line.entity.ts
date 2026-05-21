import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductTemplate } from './product-template.entity';
import { ProductAttribute } from './product-attribute.entity';

@Entity('product_template_attribute_line')
export class ProductTemplateAttributeLine extends BaseEntity {
  @ManyToOne(() => ProductTemplate)
  @JoinColumn({ name: 'product_tmpl_id' })
  product_tmpl: ProductTemplate;

  @Column({ type: 'int', nullable: true })
  product_tmpl_id: number;

  @ManyToOne(() => ProductAttribute)
  @JoinColumn({ name: 'attribute_id' })
  attribute: ProductAttribute;

  @Column({ type: 'int', nullable: true })
  attribute_id: number;

  @Column({ type: 'simple-array', nullable: true })
  value_ids: number[];
}
