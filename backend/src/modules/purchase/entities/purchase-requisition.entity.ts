import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProjectProject } from '../../project/entities/project-project.entity';
import { ResUser } from '../../res/entities/res-user.entity';

export enum RequisitionState {
  DRAFT = 'draft',
  APPROVED = 'approved',
  DONE = 'done',
}

@Entity('purchase_requisition')
export class PurchaseRequisition extends BaseEntity {
  @ManyToOne(() => ProjectProject)
  @JoinColumn({ name: 'project_id' })
  project: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;

  @ManyToOne(() => ResUser)
  @JoinColumn({ name: 'requested_uid' })
  requested_by: ResUser;

  @Column({ type: 'int', nullable: true })
  requested_uid: number;

  @Column({ type: 'date', nullable: true })
  date: Date;

  @Column({ type: 'enum', enum: RequisitionState, default: RequisitionState.DRAFT })
  state: RequisitionState;
}
