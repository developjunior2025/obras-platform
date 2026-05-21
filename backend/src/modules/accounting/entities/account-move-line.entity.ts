import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AccountMove } from './account-move.entity';
import { AccountAccount } from './account-account.entity';

@Entity('account_move_line')
export class AccountMoveLine extends BaseEntity {
  @ManyToOne(() => AccountMove)
  @JoinColumn({ name: 'move_id' })
  move: AccountMove;

  @Column({ type: 'int', nullable: true })
  move_id: number;

  @ManyToOne(() => AccountAccount)
  @JoinColumn({ name: 'account_id' })
  account: AccountAccount;

  @Column({ type: 'int', nullable: true })
  account_id: number;

  @Column({ type: 'int', nullable: true })
  product_id: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string;

  @Column({ type: 'decimal', precision: 15, scale: 4, default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 15, scale: 4, default: 0 })
  price_unit: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  price_subtotal: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  debit: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  credit: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  balance: number;

  @Column({ type: 'simple-array', nullable: true })
  tax_ids: number[];
}
