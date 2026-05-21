import { Entity, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProjectProject } from '../../project/entities/project-project.entity';

export type TipoIngreso = 'anticipo' | 'valuacion' | 'cobro' | 'ajuste';

@Entity('obras_ingresos')
export class Ingreso extends BaseEntity {
  @ManyToOne(() => ProjectProject, { nullable: true })
  @JoinColumn({ name: 'project_id' })
  obra: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;

  @Column({ type: 'varchar', length: 50 })
  tipo: TipoIngreso;

  @Column({ type: 'decimal', precision: 14, scale: 2 })
  monto: number;

  @Column({ type: 'date' })
  fecha: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  numero_comprobante: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @CreateDateColumn()
  creado_en: Date;
}
