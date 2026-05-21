import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ReportesService } from './reportes.service';

@UseGuards(JwtAuthGuard)
@Controller('accounting/obras/:obraId/reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('balance')
  getBalance(@Param('obraId') obraId: string) {
    return this.reportesService.getBalance(+obraId);
  }

  @Get('periodo')
  getMovimientosPorPeriodo(
    @Param('obraId') obraId: string,
    @Query('desde') desde: string,
    @Query('hasta') hasta: string,
  ) {
    return this.reportesService.getMovimientosPorPeriodo(+obraId, desde, hasta);
  }
}
