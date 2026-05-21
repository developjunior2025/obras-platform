import { Entity, Column, ManyToOne, JoinColumn, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ResPartner } from './res-partner.entity';
import { ResGroup } from './res-group.entity';

export enum ActorType {
  ADMINISTRATOR = 'administrator',
  CONTRACTOR = 'contractor',
  CONSUMER = 'consumer',
}

@Entity('res_users')
export class ResUser extends BaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  login: string;

  @Column({ type: 'varchar', length: 255 })
  password?: string;

  @Column({ type: 'enum', enum: ActorType })
  actor_type: ActorType;

  @ManyToOne(() => ResPartner)
  @JoinColumn({ name: 'partner_id' })
  partner: ResPartner;

  @Column({ type: 'int', nullable: true })
  partner_id: number;

  @Column({ type: 'timestamp', nullable: true })
  last_login: Date;

  @ManyToMany(() => ResGroup, (group) => group.users)
  @JoinTable({
    name: 'res_users_groups_rel',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'group_id', referencedColumnName: 'id' },
  })
  groups: ResGroup[];
}
