import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { TreasuryService } from './treasury.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('treasury')
export class TreasuryController {
  constructor(private readonly treasuryService: TreasuryService) {}

  @Get('bank-accounts')
  getBankAccounts() {
    return this.treasuryService.getBankAccounts();
  }

  @Get('cashflow')
  getCashflow() {
    return this.treasuryService.getCashflow();
  }

  @Get('movements')
  getRecentMovements() {
    return this.treasuryService.getRecentMovements();
  }

  @Get('pending-payments')
  getPendingPayments() {
    return this.treasuryService.getPendingPayments();
  }

  @Patch('payments/:id/pay')
  markAsPaid(@Param('id') id: string) {
    return this.treasuryService.markAsPaid(+id);
  }

  @Post('payments')
  createPayment(@Body() dto: any) {
    return this.treasuryService.markAsPaid(+dto.egresoId);
  }
}
