import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ResCompany } from '../../res/entities/res-company.entity';

@Entity('account_account')
export class AccountAccount extends BaseEntity {
  @Column({ type: 'varchar', length: 50 })
  code: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  account_type: string; // e.g., 'asset', 'liability', 'equity', 'revenue', 'expense'

  @ManyToOne(() => ResCompany)
  @JoinColumn({ name: 'company_id' })
  company: ResCompany;

  @Column({ type: 'int', nullable: true })
  company_id: number;
}
