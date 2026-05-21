import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AccountJournal } from './account-journal.entity';

@Entity('account_bank_statement')
export class AccountBankStatement extends BaseEntity {
  @ManyToOne(() => AccountJournal)
  @JoinColumn({ name: 'journal_id' })
  journal: AccountJournal;

  @Column({ type: 'int', nullable: true })
  journal_id: number;

  @Column({ type: 'date', nullable: true })
  date: Date;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  balance_start: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  balance_end: number;
}
