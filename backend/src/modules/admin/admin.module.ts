import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { ResUser } from '../res/entities/res-user.entity';
import { ResPartner } from '../res/entities/res-partner.entity';
import { ProjectProject } from '../project/entities/project-project.entity';
import { AccountMove } from '../accounting/entities/account-move.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ResUser, ResPartner, ProjectProject, AccountMove]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
