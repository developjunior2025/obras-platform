import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProjectProject } from '../../project/entities/project-project.entity';
import { AccountMove } from './account-move.entity';

export enum RetentionState {
  RETAINED = 'retained',
  RELEASED = 'released',
}

@Entity('account_retention')
export class AccountRetention extends BaseEntity {
  @ManyToOne(() => ProjectProject)
  @JoinColumn({ name: 'project_id' })
  project: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;

  @ManyToOne(() => AccountMove)
  @JoinColumn({ name: 'invoice_id' })
  invoice: AccountMove;

  @Column({ type: 'int', nullable: true })
  invoice_id: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  pct: number;

  @Column({ type: 'enum', enum: RetentionState, default: RetentionState.RETAINED })
  state: RetentionState;

  @Column({ type: 'date', nullable: true })
  release_date: Date;
}
