import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ingreso } from '../accounting/entities/ingreso.entity';
import { Egreso } from '../accounting/entities/egreso.entity';

@Injectable()
export class TreasuryService {
  constructor(
    @InjectRepository(Ingreso)
    private readonly ingresoRepo: Repository<Ingreso>,
    @InjectRepository(Egreso)
    private readonly egresoRepo: Repository<Egreso>,
  ) {}

  async getBankAccounts() {
    // Calcula el saldo real como total ingresos - total egresos de todas las obras
    const resIngresos = await this.ingresoRepo
      .createQueryBuilder('i')
      .select('COALESCE(SUM(i.monto), 0)', 'total')
      .getRawOne();

    const resEgresos = await this.egresoRepo
      .createQueryBuilder('e')
      .select('COALESCE(SUM(e.monto), 0)', 'total')
      .getRawOne();

    const totalIngresos = Number(resIngresos?.total ?? 0);
    const totalEgresos = Number(resEgresos?.total ?? 0);
    const balance = totalIngresos - totalEgresos;

    return [{ id: 1, name: 'Caja General de Obras', balance }];
  }

  async getCashflow() {
    const allIngresos = await this.ingresoRepo.find({ order: { fecha: 'ASC' } });
    const allEgresos = await this.egresoRepo.find({ order: { fecha: 'ASC' } });

    // Últimas 8 semanas
    const now = new Date();
    const weeks = Array.from({ length: 8 }, (_, i) => {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - (7 - i) * 7);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      return { label: `Sem ${i + 1}`, weekStart, weekEnd };
    });

    const cashflow = weeks.map(({ label, weekStart, weekEnd }) => {
      const ingresos = allIngresos
        .filter(i => {
          const d = new Date(i.fecha);
          return d >= weekStart && d <= weekEnd;
        })
        .reduce((s, i) => s + Number(i.monto), 0);

      const egresos = allEgresos
        .filter(e => {
          const d = new Date(e.fecha);
          return d >= weekStart && d <= weekEnd;
        })
        .reduce((s, e) => s + Number(e.monto), 0);

      return { week: label, ingresos, egresos };
    });

    const totalIngresos = cashflow.reduce((s, w) => s + w.ingresos, 0);
    const totalEgresos = cashflow.reduce((s, w) => s + w.egresos, 0);
    const balance = totalIngresos - totalEgresos;

    return { cashflow, totalIngresos, totalEgresos, balance };
  }

  async getRecentMovements() {
    const [ingresos, egresos] = await Promise.all([
      this.ingresoRepo.find({ order: { creado_en: 'DESC' }, take: 30 }),
      this.egresoRepo.find({ order: { creado_en: 'DESC' }, take: 30 }),
    ]);

    const movimientos = [
      ...ingresos.map(i => ({
        id: `i-${i.id}`,
        tipo: 'ingreso' as const,
        concepto: i.descripcion || i.tipo,
        categoria: i.tipo,
        monto: Number(i.monto),
        fecha: i.fecha,
        referencia: i.numero_comprobante || null,
        project_id: i.project_id,
      })),
      ...egresos.map(e => ({
        id: `e-${e.id}`,
        tipo: 'egreso' as const,
        concepto: e.descripcion || e.categoria,
        categoria: e.categoria,
        monto: Number(e.monto),
        fecha: e.fecha,
        referencia: e.numero_factura || null,
        project_id: e.project_id,
        pagado: e.pagado,
        proveedor: e.proveedor,
      })),
    ].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

    return movimientos.slice(0, 40);
  }

  async getPendingPayments() {
    const pendientes = await this.egresoRepo.find({
      where: { pagado: false },
      order: { fecha: 'ASC' },
    });
    return pendientes.map(e => ({
      id: e.id,
      concepto: e.descripcion || e.categoria,
      categoria: e.categoria,
      proveedor: e.proveedor,
      numero_factura: e.numero_factura,
      monto: Number(e.monto),
      fecha: e.fecha,
      project_id: e.project_id,
    }));
  }

  async markAsPaid(egresoId: number) {
    await this.egresoRepo.update(egresoId, { pagado: true });
    return { success: true, message: 'Pago registrado exitosamente.' };
  }
}
