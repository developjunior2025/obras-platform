import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProjectProject } from './project-project.entity';
import { ProjectStage } from './project-stage.entity';

@Entity('project_task')
export class ProjectTask extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ManyToOne(() => ProjectProject)
  @JoinColumn({ name: 'project_id' })
  project: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;

  @ManyToOne(() => ProjectStage)
  @JoinColumn({ name: 'stage_id' })
  stage: ProjectStage;

  @Column({ type: 'int', nullable: true })
  stage_id: number;

  @Column({ type: 'int', nullable: true })
  assigned_uid: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  planned_hours: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  effective_hours: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  cost_estimated: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  cost_actual: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  priority: string;

  @Column({ type: 'varchar', length: 50, default: 'pending' })
  status: string; // pending, in_progress, completed, blocked

  @Column({ type: 'date', nullable: true })
  date_deadline: Date;
}
