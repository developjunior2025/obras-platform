import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProjectProject } from './project-project.entity';

@Entity('project_document')
export class ProjectDocument extends BaseEntity {
  @ManyToOne(() => ProjectProject)
  @JoinColumn({ name: 'project_id' })
  project: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  doc_type: string;

  @Column({ type: 'text' })
  file_url: string;

  @Column({ type: 'int', nullable: true })
  uploaded_uid: number;
}
