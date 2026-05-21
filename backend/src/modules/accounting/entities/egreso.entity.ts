import { Entity, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ProjectProject } from '../../project/entities/project-project.entity';

export type CategoriaEgreso =
  | 'material'
  | 'mano_de_obra'
  | 'subcontrato'
  | 'equipo'
  | 'gasto_general';

@Entity('obras_egresos')
export class Egreso extends BaseEntity {
  @ManyToOne(() => ProjectProject, { nullable: true })
  @JoinColumn({ name: 'project_id' })
  obra: ProjectProject;

  @Column({ type: 'int', nullable: true })
  project_id: number;

  @Column({ type: 'varchar', length: 50 })
  categoria: CategoriaEgreso;

  @Column({ type: 'decimal', precision: 14, scale: 2 })
  monto: number;

  @Column({ type: 'date' })
  fecha: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  proveedor: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  numero_factura: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @Column({ type: 'boolean', default: false })
  pagado: boolean;

  @CreateDateColumn()
  creado_en: Date;
}
