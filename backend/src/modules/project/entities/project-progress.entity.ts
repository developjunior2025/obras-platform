import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProjectProject } from './project-project.entity';

export enum ProgressState {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  INVOICED = 'invoiced',
}

@Entity('project_progress')
export class ProjectProgress extends BaseEntity {
  @ManyToOne(() => ProjectProject)
  @JoinColumn({ name: 'project_id' })
  project: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;

  @Column({ type: 'date', nullable: true })
  period_start: Date;

  @Column({ type: 'date', nullable: true })
  period_end: Date;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  progress_pct: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amount_estimated: number;

  @Column({ type: 'enum', enum: ProgressState, default: ProgressState.DRAFT })
  state: ProgressState;
}
