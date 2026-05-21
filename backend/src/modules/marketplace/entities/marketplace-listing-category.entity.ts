import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('marketplace_listing_category')
export class MarketplaceListingCategory extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @ManyToOne(() => MarketplaceListingCategory, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent: MarketplaceListingCategory;

  @Column({ type: 'int', nullable: true })
  parent_id: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  icon: string;
}
