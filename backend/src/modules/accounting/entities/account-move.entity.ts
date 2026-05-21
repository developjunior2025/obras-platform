import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ResCompany } from '../../res/entities/res-company.entity';
import { ResPartner } from '../../res/entities/res-partner.entity';
import { ProjectProject } from '../../project/entities/project-project.entity';
import { AccountJournal } from './account-journal.entity';
import { MovementCategory } from './movement-category.entity';

export enum MoveType {
  ENTRY = 'entry',
  OUT_INVOICE = 'out_invoice',
  OUT_REFUND = 'out_refund',
  IN_INVOICE = 'in_invoice',
  IN_REFUND = 'in_refund',
}

export enum MoveState {
  DRAFT = 'draft',
  POSTED = 'posted',
  CANCEL = 'cancel',
}

@Entity('account_move')
export class AccountMove extends BaseEntity {
  @Column({ type: 'varchar', length: 100, nullable: true })
  name: string;

  @Column({ type: 'enum', enum: MoveType, default: MoveType.ENTRY })
  move_type: MoveType;

  @ManyToOne(() => ResPartner)
  @JoinColumn({ name: 'partner_id' })
  partner: ResPartner;

  @Column({ type: 'int', nullable: true })
  partner_id: number;

  @ManyToOne(() => ResCompany)
  @JoinColumn({ name: 'company_id' })
  company: ResCompany;

  @Column({ type: 'int', nullable: true })
  company_id: number;

  @ManyToOne(() => ProjectProject)
  @JoinColumn({ name: 'project_id' })
  project: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;

  @ManyToOne(() => AccountJournal)
  @JoinColumn({ name: 'journal_id' })
  journal: AccountJournal;

  @Column({ type: 'int', nullable: true })
  journal_id: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amount_untaxed: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amount_tax: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amount_total: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amount_residual: number;

  @Column({ type: 'enum', enum: MoveState, default: MoveState.DRAFT })
  state: MoveState;

  @Column({ type: 'date', nullable: true })
  invoice_date: Date;

  @Column({ type: 'date', nullable: true })
  invoice_date_due: Date;

  @ManyToOne(() => MovementCategory)
  @JoinColumn({ name: 'category_id' })
  category: MovementCategory;

  @Column({ type: 'int', nullable: true })
  category_id: number;
}
