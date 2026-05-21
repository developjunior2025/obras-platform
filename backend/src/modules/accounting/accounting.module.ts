import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountingService } from './accounting.service';
import { AccountingController } from './accounting.controller';
import { AccountAccount } from './entities/account-account.entity';
import { AccountJournal } from './entities/account-journal.entity';
import { AccountMove } from './entities/account-move.entity';
import { AccountMoveLine } from './entities/account-move-line.entity';
import { AccountTax } from './entities/account-tax.entity';
import { AccountPayment } from './entities/account-payment.entity';
import { AccountRetention } from './entities/account-retention.entity';
import { AccountBankStatement } from './entities/account-bank-statement.entity';
import { AccountBankStatementLine } from './entities/account-bank-statement-line.entity';
import { MovementCategory } from './entities/movement-category.entity';
// Módulo Contable de Obras (Ingreso / Egreso por proyecto)
import { Ingreso } from './entities/ingreso.entity';
import { Egreso } from './entities/egreso.entity';
import { IngresosService } from './ingresos.service';
import { EgresosService } from './egresos.service';
import { ReportesService } from './reportes.service';
import { IngresosController } from './ingresos.controller';
import { EgresosController } from './egresos.controller';
import { ReportesController } from './reportes.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AccountAccount,
      AccountJournal,
      AccountMove,
      AccountMoveLine,
      AccountTax,
      AccountPayment,
      AccountRetention,
      AccountBankStatement,
      AccountBankStatementLine,
      MovementCategory,
      // Obras Contable
      Ingreso,
      Egreso,
    ]),
  ],
  controllers: [
    AccountingController,
    IngresosController,
    EgresosController,
    ReportesController,
  ],
  providers: [
    AccountingService,
    IngresosService,
    EgresosService,
    ReportesService,
  ],
  exports: [IngresosService, EgresosService, ReportesService],
})
export class AccountingModule {}
