import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Egreso } from './entities/egreso.entity';

@Injectable()
export class EgresosService {
  constructor(
    @InjectRepository(Egreso)
    private readonly egresoRepo: Repository<Egreso>,
  ) {}

  async crear(obraId: number, dto: any) {
    const egreso = this.egresoRepo.create({ ...dto, project_id: obraId });
    return this.egresoRepo.save(egreso);
  }

  async listarPorObra(obraId: number) {
    return this.egresoRepo.find({
      where: { project_id: obraId },
      order: { fecha: 'DESC' },
    });
  }

  async totalPorCategoria(obraId: number) {
    return this.egresoRepo
      .createQueryBuilder('e')
      .select('e.categoria', 'categoria')
      .addSelect('SUM(e.monto)', 'total')
      .where('e.project_id = :obraId', { obraId })
      .groupBy('e.categoria')
      .getRawMany();
  }

  async listarPorPeriodo(obraId: number, desde: Date, hasta: Date) {
    return this.egresoRepo.find({
      where: { project_id: obraId, fecha: Between(desde, hasta) },
      order: { fecha: 'ASC' },
    });
  }

  async totalAcumulado(obraId: number): Promise<number> {
    const result = await this.egresoRepo
      .createQueryBuilder('e')
      .select('COALESCE(SUM(e.monto), 0)', 'total')
      .where('e.project_id = :obraId', { obraId })
      .getRawOne();
    return Number(result?.total ?? 0);
  }
}
