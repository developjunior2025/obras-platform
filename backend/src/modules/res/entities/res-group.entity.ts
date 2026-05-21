import { Entity, Column, ManyToOne, JoinColumn, ManyToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ResCompany } from './res-company.entity';
import { ResUser } from './res-user.entity';

@Entity('res_groups')
export class ResGroup extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string;

  @ManyToOne(() => ResCompany)
  @JoinColumn({ name: 'company_id' })
  company: ResCompany;

  @Column({ type: 'int', nullable: true })
  company_id: number;

  @Column({ type: 'json', nullable: true })
  permissions: any;

  @ManyToMany(() => ResUser, (user) => user.groups)
  users: ResUser[];
}
