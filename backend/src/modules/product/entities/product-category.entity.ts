import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('product_category')
export class ProductCategory extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @ManyToOne(() => ProductCategory, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent: ProductCategory;

  @Column({ type: 'int', nullable: true })
  parent_id: number;
}
