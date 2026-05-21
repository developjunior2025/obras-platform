import { Injectable } from '@nestjs/common';
import { IngresosService } from './ingresos.service';
import { EgresosService } from './egresos.service';

@Injectable()
export class ReportesService {
  constructor(
    private readonly ingresosService: IngresosService,
    private readonly egresosService: EgresosService,
  ) {}

  async getBalance(obraId: number) {
    const [totalIngresos, totalEgresos, porTipo, porCategoria] = await Promise.all([
      this.ingresosService.totalAcumulado(obraId),
      this.egresosService.totalAcumulado(obraId),
      this.ingresosService.totalPorTipo(obraId),
      this.egresosService.totalPorCategoria(obraId),
    ]);

    const saldo = totalIngresos - totalEgresos;
    const margenPct = totalIngresos > 0 ? ((saldo / totalIngresos) * 100).toFixed(1) : '0.0';

    return {
      totalIngresos,
      totalEgresos,
      saldo,
      margenPct: Number(margenPct),
      saludFinanciera: saldo >= 0 ? 'positiva' : 'negativa',
      desglose: {
        ingresosPorTipo: porTipo,
        egresosPorCategoria: porCategoria,
      },
    };
  }

  async getMovimientosPorPeriodo(obraId: number, desde: string, hasta: string) {
    const desdeDate = new Date(desde);
    const hastaDate = new Date(hasta);

    const [ingresos, egresos] = await Promise.all([
      this.ingresosService.listarPorPeriodo(obraId, desdeDate, hastaDate),
      this.egresosService.listarPorPeriodo(obraId, desdeDate, hastaDate),
    ]);

    const movimientos = [
      ...ingresos.map(i => ({ tipo: 'ingreso', categoria: i.tipo, monto: Number(i.monto), fecha: i.fecha, descripcion: i.descripcion })),
      ...egresos.map(e => ({ tipo: 'egreso', categoria: e.categoria, monto: -Number(e.monto), fecha: e.fecha, descripcion: e.descripcion })),
    ].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

    const totalIngresos = ingresos.reduce((s, i) => s + Number(i.monto), 0);
    const totalEgresos = egresos.reduce((s, e) => s + Number(e.monto), 0);

    return {
      movimientos,
      resumen: { totalIngresos, totalEgresos, saldo: totalIngresos - totalEgresos },
    };
  }
}
