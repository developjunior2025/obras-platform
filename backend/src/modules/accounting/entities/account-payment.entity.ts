import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AccountMove } from './account-move.entity';
import { ResPartner } from '../../res/entities/res-partner.entity';
import { AccountJournal } from './account-journal.entity';

@Entity('account_payment')
export class AccountPayment extends BaseEntity {
  @ManyToOne(() => AccountMove)
  @JoinColumn({ name: 'move_id' })
  move: AccountMove;

  @Column({ type: 'int', nullable: true })
  move_id: number;

  @ManyToOne(() => ResPartner)
  @JoinColumn({ name: 'partner_id' })
  partner: ResPartner;

  @Column({ type: 'int', nullable: true })
  partner_id: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amount: number;

  @Column({ type: 'varchar', length: 50 })
  payment_type: string; // e.g., 'inbound', 'outbound'

  @ManyToOne(() => AccountJournal)
  @JoinColumn({ name: 'journal_id' })
  journal: AccountJournal;

  @Column({ type: 'int', nullable: true })
  journal_id: number;

  @Column({ type: 'date', nullable: true })
  date: Date;

  @Column({ type: 'varchar', length: 50, default: 'draft' })
  state: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  ref: string;
}
