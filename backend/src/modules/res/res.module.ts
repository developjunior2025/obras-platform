import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResPartner } from './entities/res-partner.entity';
import { ResCompany } from './entities/res-company.entity';
import { ResUser } from './entities/res-user.entity';
import { ResGroup } from './entities/res-group.entity';
import { ResCountry } from './entities/res-country.entity';
import { ResCurrency } from './entities/res-currency.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { GroupsController } from './groups.controller';
import { GroupsService } from './groups.service';
import { PartnerController } from './partner.controller';
import { PartnerService } from './partner.service';
import { CompanyController } from './company.controller';
import { CompanyService } from './company.service';
import { DatabaseSeederService } from './database-seeder.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ResPartner,
      ResCompany,
      ResUser,
      ResGroup,
      ResCountry,
      ResCurrency,
    ]),
  ],
  exports: [TypeOrmModule],
  controllers: [UsersController, GroupsController, PartnerController, CompanyController],
  providers: [UsersService, GroupsService, PartnerService, CompanyService, DatabaseSeederService],
})
export class ResModule {}
