import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { FiscalService } from './fiscal.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('fiscal')
export class FiscalController {
  constructor(private readonly fiscalService: FiscalService) {}

  @Get('cfdi')
  getPendingCFDIs() {
    return this.fiscalService.getPendingCFDIs();
  }

  @Post('cfdi/stamp')
  stampCFDI(@Body() stampDto: any) {
    return this.fiscalService.stampCFDI(stampDto);
  }

  @Get('vat')
  getVATSummary() {
    return this.fiscalService.getVATSummary();
  }
}
