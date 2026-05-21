import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { IngresosService } from './ingresos.service';

@UseGuards(JwtAuthGuard)
@Controller('accounting/obras/:obraId/ingresos')
export class IngresosController {
  constructor(private readonly ingresosService: IngresosService) {}

  @Post()
  crear(@Param('obraId') obraId: string, @Body() dto: any) {
    return this.ingresosService.crear(+obraId, dto);
  }

  @Get()
  listar(@Param('obraId') obraId: string) {
    return this.ingresosService.listarPorObra(+obraId);
  }

  @Get('por-tipo')
  porTipo(@Param('obraId') obraId: string) {
    return this.ingresosService.totalPorTipo(+obraId);
  }

  @Get('periodo')
  porPeriodo(
    @Param('obraId') obraId: string,
    @Query('desde') desde: string,
    @Query('hasta') hasta: string,
  ) {
    return this.ingresosService.listarPorPeriodo(+obraId, new Date(desde), new Date(hasta));
  }
}
