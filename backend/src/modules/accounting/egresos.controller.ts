import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { EgresosService } from './egresos.service';

@UseGuards(JwtAuthGuard)
@Controller('accounting/obras/:obraId/egresos')
export class EgresosController {
  constructor(private readonly egresosService: EgresosService) {}

  @Post()
  crear(@Param('obraId') obraId: string, @Body() dto: any) {
    return this.egresosService.crear(+obraId, dto);
  }

  @Get()
  listar(@Param('obraId') obraId: string) {
    return this.egresosService.listarPorObra(+obraId);
  }

  @Get('por-categoria')
  porCategoria(@Param('obraId') obraId: string) {
    return this.egresosService.totalPorCategoria(+obraId);
  }

  @Get('periodo')
  porPeriodo(
    @Param('obraId') obraId: string,
    @Query('desde') desde: string,
    @Query('hasta') hasta: string,
  ) {
    return this.egresosService.listarPorPeriodo(+obraId, new Date(desde), new Date(hasta));
  }
}
