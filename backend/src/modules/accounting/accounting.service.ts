import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountAccount } from './entities/account-account.entity';
import { AccountMove } from './entities/account-move.entity';
import { AccountMoveLine } from './entities/account-move-line.entity';
import { MovementCategory } from './entities/movement-category.entity';

@Injectable()
export class AccountingService {
  constructor(
    @InjectRepository(AccountAccount)
    private readonly accountRepository: Repository<AccountAccount>,
    @InjectRepository(AccountMove)
    private readonly moveRepository: Repository<AccountMove>,
    @InjectRepository(AccountMoveLine)
    private readonly moveLineRepository: Repository<AccountMoveLine>,
    @InjectRepository(MovementCategory)
    private readonly categoryRepository: Repository<MovementCategory>,
  ) {}

  async getChartOfAccounts() {
    return this.accountRepository.find();
  }

  async getInvoices(type: string, projectId?: number) {
    const moveType = type === 'in' ? 'in_invoice' : 'out_invoice';
    const where: any = { move_type: moveType as any };
    if (projectId) {
      where.project_id = projectId;
    }
    return this.moveRepository.find({ where });
  }

  async createInvoice(createInvoiceDto: any) {
    const invoice = this.moveRepository.create(createInvoiceDto);
    return this.moveRepository.save(invoice);
  }

  async getJournalEntries() {
    return this.moveRepository.find({ where: { move_type: 'entry' as any } });
  }

  async createJournalEntry(createEntryDto: any) {
    const entry = this.moveRepository.create({ ...createEntryDto, move_type: 'entry' as any });
    return this.moveRepository.save(entry);
  }

  async getTrialBalance() {
    return { data: 'Trial balance report' };
  }

  async getProfitLoss() {
    return { data: 'Profit & Loss report' };
  }

  async getBalanceSheet() {
    return { data: 'Balance Sheet report' };
  }

  async getCashFlow() {
    return { data: 'Cash flow report' };
  }

  async getMovementCategories(type?: string) {
    const where = type ? { type: type as any } : {};
    return this.categoryRepository.find({ where, order: { name: 'ASC' } });
  }

  async createMovementCategory(dto: any) {
    const cat = this.categoryRepository.create(dto);
    return this.categoryRepository.save(cat);
  }

  async deleteMovementCategory(id: number) {
    await this.categoryRepository.delete(id);
    return { success: true };
  }

  async updateInvoiceState(id: number, state: string) {
    await this.moveRepository.update(id, { state: state as any });
    return this.moveRepository.findOne({ where: { id } });
  }
}
