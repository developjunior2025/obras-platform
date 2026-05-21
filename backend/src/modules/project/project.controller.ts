import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ProjectService } from './project.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('project')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get('dashboard')
  getDashboard() {
    return this.projectService.getDashboard();
  }

  @Get('dashboard-metrics')
  getDashboardMetrics() {
    return this.projectService.getDashboardMetrics();
  }

  @Post('projects')
  createProject(@Body() createProjectDto: any) {
    return this.projectService.createProject(createProjectDto);
  }

  @Get('projects')
  getProjects() {
    return this.projectService.getProjects();
  }

  @Get('projects/:id')
  getProjectById(@Param('id') id: string) {
    return this.projectService.getProjectById(+id);
  }

  @Patch('projects/:id')
  updateProject(@Param('id') id: string, @Body() updateProjectDto: any) {
    return this.projectService.updateProject(+id, updateProjectDto);
  }

  @Delete('projects/:id')
  deleteProject(@Param('id') id: string) {
    return this.projectService.deleteProject(+id);
  }

  @Get('projects/:id/kpis')
  getProjectKPIs(@Param('id') id: string) {
    return this.projectService.getProjectKPIs(+id);
  }

  @Get('projects/:id/tasks')
  getProjectTasks(@Param('id') id: string) {
    return this.projectService.getProjectTasks(+id);
  }

  @Get('projects/:id/stages')
  getProjectStages(@Param('id') id: string) {
    return this.projectService.getProjectStages(+id);
  }

  @Post('projects/:id/stages')
  createProjectStage(@Param('id') id: string, @Body() createStageDto: any) {
    return this.projectService.createProjectStage(+id, createStageDto);
  }

  @Post('projects/:id/tasks')
  createProjectTask(@Param('id') id: string, @Body() createTaskDto: any) {
    return this.projectService.createProjectTask(+id, createTaskDto);
  }

  @Patch('tasks/:id')
  updateTask(@Param('id') id: string, @Body() updateTaskDto: any) {
    return this.projectService.updateTask(+id, updateTaskDto);
  }

  @Get('projects/:id/budget')
  getProjectBudget(@Param('id') id: string) {
    return this.projectService.getProjectBudget(+id);
  }

  @Post('projects/:id/budget')
  createProjectBudgetLine(@Param('id') id: string, @Body() createBudgetDto: any) {
    return this.projectService.createProjectBudgetLine(+id, createBudgetDto);
  }

  @Patch('budget-lines/:id')
  updateBudgetLine(@Param('id') id: string, @Body() updateBudgetDto: any) {
    return this.projectService.updateBudgetLine(+id, updateBudgetDto);
  }

  @Get('projects/:id/progress')
  getProjectProgress(@Param('id') id: string) {
    return this.projectService.getProjectProgress(+id);
  }

  @Post('projects/:id/progress')
  createProjectProgress(@Param('id') id: string, @Body() createProgressDto: any) {
    return this.projectService.createProjectProgress(+id, createProgressDto);
  }

  @Patch('progress/:id/submit')
  submitProgress(@Param('id') id: string) {
    return this.projectService.submitProgress(+id);
  }

  @Patch('progress/:id/approve')
  approveProgress(@Param('id') id: string) {
    return this.projectService.approveProgress(+id);
  }

  @Get('projects/:id/documents')
  getProjectDocuments(@Param('id') id: string) {
    return this.projectService.getProjectDocuments(+id);
  }

  @Post('projects/:id/documents')
  uploadProjectDocument(@Param('id') id: string, @Body() createDocumentDto: any) {
    return this.projectService.uploadProjectDocument(+id, createDocumentDto);
  }

  @Delete('documents/:id')
  deleteDocument(@Param('id') id: string) {
    return this.projectService.deleteDocument(+id);
  }

  @Get('projects/:id/cashflow')
  getProjectCashflow(@Param('id') id: string) {
    return this.projectService.getProjectCashflow(+id);
  }
}
