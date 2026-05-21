import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AccountBankStatement } from './account-bank-statement.entity';
import { AccountMove } from './account-move.entity';

@Entity('account_bank_statement_line')
export class AccountBankStatementLine extends BaseEntity {
  @ManyToOne(() => AccountBankStatement)
  @JoinColumn({ name: 'statement_id' })
  statement: AccountBankStatement;

  @Column({ type: 'int', nullable: true })
  statement_id: number;

  @Column({ type: 'date', nullable: true })
  date: Date;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amount: number;

  @ManyToOne(() => AccountMove)
  @JoinColumn({ name: 'move_id' })
  move: AccountMove;

  @Column({ type: 'int', nullable: true })
  move_id: number;
}
