import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProjectProject } from './project-project.entity';

@Entity('project_stage')
export class ProjectStage extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'int', default: 0 })
  sequence: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  state: string;

  @ManyToOne(() => ProjectProject)
  @JoinColumn({ name: 'project_id' })
  project: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;
}
