import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('project_task_type')
export class ProjectTaskType extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string; // e.g. materials, labor, equipment, subcontracts
}
