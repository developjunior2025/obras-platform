import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ResPartner } from '../../res/entities/res-partner.entity';
import { ProjectProject } from '../../project/entities/project-project.entity';

export enum PurchaseOrderState {
  DRAFT = 'draft',
  SENT = 'sent',
  PURCHASE = 'purchase',
  DONE = 'done',
  CANCEL = 'cancel',
}

@Entity('purchase_order')
export class PurchaseOrder extends BaseEntity {
  @Column({ type: 'varchar', length: 100, nullable: true })
  name: string;

  @ManyToOne(() => ResPartner)
  @JoinColumn({ name: 'partner_id' })
  partner: ResPartner;

  @Column({ type: 'int', nullable: true })
  partner_id: number;

  @ManyToOne(() => ProjectProject)
  @JoinColumn({ name: 'project_id' })
  project: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;

  @Column({ type: 'enum', enum: PurchaseOrderState, default: PurchaseOrderState.DRAFT })
  state: PurchaseOrderState;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  amount_total: number;
}
