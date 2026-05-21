import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TreasuryController } from './treasury.controller';
import { TreasuryService } from './treasury.service';
import { AccountMove } from '../accounting/entities/account-move.entity';
import { Ingreso } from '../accounting/entities/ingreso.entity';
import { Egreso } from '../accounting/entities/egreso.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AccountMove, Ingreso, Egreso])],
  controllers: [TreasuryController],
  providers: [TreasuryService],
})
export class TreasuryModule {}
