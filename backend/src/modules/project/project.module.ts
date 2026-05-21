import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectService } from './project.service';
import { ProjectController } from './project.controller';
import { ProjectProject } from './entities/project-project.entity';
import { ProjectStage } from './entities/project-stage.entity';
import { ProjectTask } from './entities/project-task.entity';
import { ProjectTaskType } from './entities/project-task-type.entity';
import { ProjectBudgetLine } from './entities/project-budget-line.entity';
import { ProjectProgress } from './entities/project-progress.entity';
import { ProjectDocument } from './entities/project-document.entity';
import { AccountMove } from '../accounting/entities/account-move.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProjectProject,
      ProjectStage,
      ProjectTask,
      ProjectTaskType,
      ProjectBudgetLine,
      ProjectProgress,
      ProjectDocument,
      AccountMove,
    ]),
  ],
  controllers: [ProjectController],
  providers: [ProjectService],
})
export class ProjectModule {}
