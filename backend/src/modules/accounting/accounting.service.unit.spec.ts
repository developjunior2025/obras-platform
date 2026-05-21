import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountingService } from '../accounting/accounting.service';
import { AccountMove } from '../accounting/entities/account-move.entity';
import { AccountMoveLine } from '../accounting/entities/account-move-line.entity';

describe('AccountingService (unit)', () => {
  let service: AccountingService;
  let moveRepo: Partial<Repository<AccountMove>>;
  let moveLineRepo: Partial<Repository<AccountMoveLine>>;

  beforeEach(async () => {
    moveRepo = {
      find: jest.fn().mockResolvedValue([]),
      findOne: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockReturnValue({}),
      save: jest.fn().mockResolvedValue({ id: 1 }),
    };
    moveLineRepo = {
      find: jest.fn().mockResolvedValue([]),
    };

    service = new AccountingService(
      {} as any, // accountRepository stub
      moveRepo as Repository<AccountMove>,
      moveLineRepo as Repository<AccountMoveLine>,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('getInvoices("out") should filter by out_invoice move_type', async () => {
    await service.getInvoices('out');
    expect(moveRepo.find).toHaveBeenCalledWith({ where: { move_type: 'out_invoice' } });
  });

  it('getInvoices("in") should filter by in_invoice move_type', async () => {
    await service.getInvoices('in');
    expect(moveRepo.find).toHaveBeenCalledWith({ where: { move_type: 'in_invoice' } });
  });

  it('createInvoice should persist and return the invoice', async () => {
    const dto = { move_type: 'out_invoice', amount_total: 5000 };
    const result = await service.createInvoice(dto);
    expect(moveRepo.create).toHaveBeenCalledWith(dto);
    expect(moveRepo.save).toHaveBeenCalled();
    expect(result).toEqual({ id: 1 });
  });
});
