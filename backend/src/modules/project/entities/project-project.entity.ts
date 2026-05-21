import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ResCompany } from '../../res/entities/res-company.entity';
import { ResPartner } from '../../res/entities/res-partner.entity';

export enum ProjectState {
  DRAFT = 'draft',
  IN_PROGRESS = 'in_progress',
  DONE = 'done',
  CANCELLED = 'cancelled',
}

@Entity('project_project')
export class ProjectProject extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  code: string;

  @Column({ type: 'enum', enum: ProjectState, default: ProjectState.DRAFT })
  state: ProjectState;

  @ManyToOne(() => ResCompany)
  @JoinColumn({ name: 'company_id' })
  company: ResCompany;

  @Column({ type: 'int', nullable: true })
  company_id: number;

  @ManyToOne(() => ResPartner)
  @JoinColumn({ name: 'partner_id' })
  partner: ResPartner;

  @Column({ type: 'int', nullable: true })
  partner_id: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  budget_total: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  budget_spent: number;

  @Column({ type: 'date', nullable: true })
  date_start: Date;

  @Column({ type: 'date', nullable: true })
  date_end: Date;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude: number;
}
