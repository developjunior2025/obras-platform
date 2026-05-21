import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Ingreso } from './entities/ingreso.entity';

@Injectable()
export class IngresosService {
  constructor(
    @InjectRepository(Ingreso)
    private readonly ingresoRepo: Repository<Ingreso>,
  ) {}

  async crear(obraId: number, dto: any) {
    const ingreso = this.ingresoRepo.create({ ...dto, project_id: obraId });
    return this.ingresoRepo.save(ingreso);
  }

  async listarPorObra(obraId: number) {
    return this.ingresoRepo.find({
      where: { project_id: obraId },
      order: { fecha: 'DESC' },
    });
  }

  async totalPorTipo(obraId: number) {
    return this.ingresoRepo
      .createQueryBuilder('i')
      .select('i.tipo', 'tipo')
      .addSelect('SUM(i.monto)', 'total')
      .where('i.project_id = :obraId', { obraId })
      .groupBy('i.tipo')
      .getRawMany();
  }

  async listarPorPeriodo(obraId: number, desde: Date, hasta: Date) {
    return this.ingresoRepo.find({
      where: { project_id: obraId, fecha: Between(desde, hasta) },
      order: { fecha: 'ASC' },
    });
  }

  async totalAcumulado(obraId: number): Promise<number> {
    const result = await this.ingresoRepo
      .createQueryBuilder('i')
      .select('COALESCE(SUM(i.monto), 0)', 'total')
      .where('i.project_id = :obraId', { obraId })
      .getRawOne();
    return Number(result?.total ?? 0);
  }
}
