import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('res_currency')
export class ResCurrency extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 10, unique: true })
  symbol: string;

  @Column({ type: 'varchar', length: 10, unique: true })
  code: string;
}
