import { Controller, Get, Post, Body, Param, Query, UseGuards, Delete, Patch } from '@nestjs/common';
import { AccountingService } from './accounting.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('accounting')
export class AccountingController {
  constructor(private readonly accountingService: AccountingService) {}

  @Get('chart-of-accounts')
  getChartOfAccounts() {
    return this.accountingService.getChartOfAccounts();
  }

  @Get('invoices/:type')
  getInvoices(@Param('type') type: string, @Query('project_id') projectId?: string) {
    // type can be 'in' or 'out'
    return this.accountingService.getInvoices(type, projectId ? parseInt(projectId) : undefined);
  }

  @Post('invoices')
  createInvoice(@Body() createInvoiceDto: any) {
    return this.accountingService.createInvoice(createInvoiceDto);
  }

  @Get('journal-entries')
  getJournalEntries() {
    return this.accountingService.getJournalEntries();
  }

  @Post('journal-entries')
  createJournalEntry(@Body() createEntryDto: any) {
    return this.accountingService.createJournalEntry(createEntryDto);
  }

  @Get('trial-balance')
  getTrialBalance() {
    return this.accountingService.getTrialBalance();
  }

  @Get('profit-loss')
  getProfitLoss() {
    return this.accountingService.getProfitLoss();
  }

  @Get('balance-sheet')
  getBalanceSheet() {
    return this.accountingService.getBalanceSheet();
  }

  @Get('cash-flow')
  getCashFlow() {
    return this.accountingService.getCashFlow();
  }

  // --- Obras Accounting Ext ---
  @Get('movement-categories')
  getMovementCategories(@Query('type') type?: string) {
    return this.accountingService.getMovementCategories(type);
  }

  @Post('movement-categories')
  createMovementCategory(@Body() dto: any) {
    return this.accountingService.createMovementCategory(dto);
  }

  @Delete('movement-categories/:id')
  deleteMovementCategory(@Param('id') id: string) {
    return this.accountingService.deleteMovementCategory(+id);
  }

  @Patch('invoices/:id/state')
  updateInvoiceState(@Param('id') id: string, @Body('state') state: string) {
    return this.accountingService.updateInvoiceState(+id, state);
  }
}
