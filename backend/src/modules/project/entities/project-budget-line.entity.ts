import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProjectProject } from './project-project.entity';
import { ProjectTask } from './project-task.entity';

@Entity('project_budget_line')
export class ProjectBudgetLine extends BaseEntity {
  @ManyToOne(() => ProjectProject)
  @JoinColumn({ name: 'project_id' })
  project: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;

  @ManyToOne(() => ProjectTask)
  @JoinColumn({ name: 'task_id' })
  task: ProjectTask;

  @Column({ type: 'int', nullable: true })
  task_id: number;

  @Column({ type: 'varchar', length: 255 })
  concept: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  unit: string;

  @Column({ type: 'decimal', precision: 15, scale: 4, default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  unit_price: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  total: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  cost_code: string;
}
