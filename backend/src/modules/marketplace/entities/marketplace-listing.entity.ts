import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProductTemplate } from '../../product/entities/product-template.entity';
import { ResUser } from '../../res/entities/res-user.entity';
import { ResCompany } from '../../res/entities/res-company.entity';

export enum ListingState {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  REJECTED = 'rejected',
}

@Entity('marketplace_listing')
export class MarketplaceListing extends BaseEntity {
  @ManyToOne(() => ProductTemplate)
  @JoinColumn({ name: 'product_tmpl_id' })
  product_tmpl: ProductTemplate;

  @Column({ type: 'int', nullable: true })
  product_tmpl_id: number;

  @ManyToOne(() => ResUser)
  @JoinColumn({ name: 'seller_uid' })
  seller: ResUser;

  @Column({ type: 'int', nullable: true })
  seller_uid: number;

  @ManyToOne(() => ResCompany)
  @JoinColumn({ name: 'company_id' })
  company: ResCompany;

  @Column({ type: 'int', nullable: true })
  company_id: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'json', nullable: true })
  images: any;

  @Column({ type: 'enum', enum: ListingState, default: ListingState.DRAFT })
  state: ListingState;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating_avg: number;

  @Column({ type: 'int', default: 0 })
  review_count: number;
}
