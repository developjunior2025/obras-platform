import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ResCompany } from '../../res/entities/res-company.entity';

export enum JournalType {
  SALE = 'sale',
  PURCHASE = 'purchase',
  CASH = 'cash',
  BANK = 'bank',
  GENERAL = 'general',
}

@Entity('account_journal')
export class AccountJournal extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'enum', enum: JournalType, default: JournalType.GENERAL })
  type: JournalType;

  @ManyToOne(() => ResCompany)
  @JoinColumn({ name: 'company_id' })
  company: ResCompany;

  @Column({ type: 'int', nullable: true })
  company_id: number;
}
