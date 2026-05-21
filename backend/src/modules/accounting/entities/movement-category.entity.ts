import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum MovementCategoryType {
  INGRESO = 'ingreso',
  EGRESO = 'egreso',
}

@Entity('movement_categories')
export class MovementCategory extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'enum', enum: MovementCategoryType })
  type: MovementCategoryType;

  @Column({ type: 'boolean', default: true })
  active: boolean;
}
