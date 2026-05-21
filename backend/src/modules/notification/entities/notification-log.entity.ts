import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ResUser } from '../../res/entities/res-user.entity';

export enum NotificationChannel {
  EMAIL = 'email',
  PUSH = 'push',
  IN_APP = 'in_app',
}

export enum NotificationState {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed',
}

@Entity('notification_log')
export class NotificationLog extends BaseEntity {
  @ManyToOne(() => ResUser)
  @JoinColumn({ name: 'user_id' })
  user: ResUser;

  @Column({ type: 'int', nullable: true })
  user_id: number;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'enum', enum: NotificationChannel, default: NotificationChannel.IN_APP })
  channel: NotificationChannel;

  @Column({ type: 'enum', enum: NotificationState, default: NotificationState.PENDING })
  state: NotificationState;

  @Column({ type: 'timestamp', nullable: true })
  sent_at: Date;

  @Column({ type: 'boolean', default: false })
  read: boolean;
}
