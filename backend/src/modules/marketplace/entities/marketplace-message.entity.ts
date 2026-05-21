import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { MarketplaceConversation } from './marketplace-conversation.entity';
import { ResUser } from '../../res/entities/res-user.entity';

@Entity('marketplace_message')
export class MarketplaceMessage extends BaseEntity {
  @ManyToOne(() => MarketplaceConversation)
  @JoinColumn({ name: 'conversation_id' })
  conversation: MarketplaceConversation;

  @Column({ type: 'int', nullable: true })
  conversation_id: number;

  @ManyToOne(() => ResUser)
  @JoinColumn({ name: 'sender_uid' })
  sender: ResUser;

  @Column({ type: 'int', nullable: true })
  sender_uid: number;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'timestamp', nullable: true })
  read_at: Date;
}
