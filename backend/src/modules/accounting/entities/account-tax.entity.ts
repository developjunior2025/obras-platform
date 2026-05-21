import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ResCompany } from '../../res/entities/res-company.entity';

@Entity('account_tax')
export class AccountTax extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  type_tax_use: string; // e.g., 'sale', 'purchase', 'none'

  @Column({ type: 'decimal', precision: 15, scale: 4, default: 0 })
  amount: number;

  @Column({ type: 'varchar', length: 50 })
  amount_type: string; // e.g., 'percent', 'fixed'

  @ManyToOne(() => ResCompany)
  @JoinColumn({ name: 'company_id' })
  company: ResCompany;

  @Column({ type: 'int', nullable: true })
  company_id: number;
}
