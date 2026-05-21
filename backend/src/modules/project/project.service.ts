import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectProject, ProjectState } from './entities/project-project.entity';
import { ProjectTask } from './entities/project-task.entity';
import { ProjectBudgetLine } from './entities/project-budget-line.entity';
import { ProjectProgress } from './entities/project-progress.entity';
import { ProjectDocument } from './entities/project-document.entity';
import { ProjectStage } from './entities/project-stage.entity';
import { AccountMove } from '../accounting/entities/account-move.entity';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(ProjectProject)
    private readonly projectRepository: Repository<ProjectProject>,
    @InjectRepository(ProjectTask)
    private readonly taskRepository: Repository<ProjectTask>,
    @InjectRepository(ProjectBudgetLine)
    private readonly budgetRepository: Repository<ProjectBudgetLine>,
    @InjectRepository(ProjectProgress)
    private readonly progressRepository: Repository<ProjectProgress>,
    @InjectRepository(ProjectDocument)
    private readonly documentRepository: Repository<ProjectDocument>,
    @InjectRepository(ProjectStage)
    private readonly stageRepository: Repository<ProjectStage>,
    @InjectRepository(AccountMove)
    private readonly moveRepository: Repository<AccountMove>,
  ) {}

  async getDashboard() {
    return { message: 'Dashboard summary' };
  }

  async getDashboardMetrics() {
    const projects = await this.projectRepository.find();
    const allTasks = await this.taskRepository.find();
    const allInvoices = await this.moveRepository.find({
      where: { state: 'posted' as any },
    });

    // KPI cards
    const activeProjects = projects.filter(p => p.state === ProjectState.IN_PROGRESS || p.state === ProjectState.DRAFT).length;
    const pendingTasks = allTasks.filter(t => !t.status || t.status === 'pending').length;
    const completedTasks = allTasks.filter(t => t.status === 'completed').length;

    // Due invoices (out_invoice not fully paid = residual > 0)
    const dueInvoices = allInvoices.filter(i => i.move_type === 'out_invoice' && Number(i.amount_residual) > 0).length;

    // Overall progress
    const totalTasks = allTasks.length;
    const overallProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // S-Curve: group tasks by planned_date_end week (past 6 periods)
    const now = new Date();
    const sCurve = Array.from({ length: 6 }, (_, i) => {
      const weekNum = i + 1;
      const weekEnd = new Date(now);
      weekEnd.setDate(weekEnd.getDate() - (5 - i) * 7);
      const tasksUntilWeek = allTasks.filter(t => {
        if (!t.date_deadline) return false;
        return new Date(t.date_deadline) <= weekEnd;
      });
      const planned = totalTasks > 0 ? Math.round((Math.min(tasksUntilWeek.length, totalTasks) / totalTasks) * 100) : weekNum * 15;
      const completed = tasksUntilWeek.filter(t => t.status === 'completed').length;
      const actual = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;
      return { period: `Sem ${weekNum}`, plannedPct: planned, actualPct: actual };
    });

    // Budget variance per project (top 5)
    const variance = await Promise.all(
      projects.slice(0, 5).map(async p => {
        const spent = allInvoices
          .filter(i => i.project_id === p.id && i.move_type === 'in_invoice')
          .reduce((sum, i) => sum + Number(i.amount_total || 0), 0);
        return {
          taskName: p.name,
          budget: Number(p.budget_total || 0),
          actual: spent,
        };
      })
    );

    return {
      activeProjects,
      pendingTasks,
      dueInvoices,
      overallProgress,
      sCurve,
      variance,
    };
  }

  async createProject(createProjectDto: any) {
    const project = this.projectRepository.create(createProjectDto);
    return this.projectRepository.save(project);
  }

  async getProjects() {
    const projects = await this.projectRepository.find();
    // Compute budget_spent dynamically for all listed projects
    for (const p of projects) {
      const invoices = await this.moveRepository.find({
        where: {
          project_id: p.id,
          move_type: 'in_invoice' as any,
          state: 'posted' as any,
        }
      });
      p.budget_spent = invoices.reduce((sum, inv) => sum + Number(inv.amount_total || 0), 0);
    }
    return projects;
  }

  async getProjectById(id: number) {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) throw new NotFoundException();
    
    // Dynamically calculate spent budget
    const invoices = await this.moveRepository.find({
      where: {
        project_id: id,
        move_type: 'in_invoice' as any,
        state: 'posted' as any,
      }
    });
    project.budget_spent = invoices.reduce((sum, inv) => sum + Number(inv.amount_total || 0), 0);
    return project;
  }

  async updateProject(id: number, updateProjectDto: any) {
    await this.projectRepository.update(id, updateProjectDto);
    return this.getProjectById(id);
  }

  async deleteProject(id: number) {
    await this.projectRepository.update(id, { active: false });
    return { message: 'Project deactivated' };
  }

  async getProjectKPIs(id: number) {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');

    const tasks = await this.taskRepository.find({ where: { project_id: id } });
    const budgetLines = await this.budgetRepository.find({ where: { project_id: id } });

    // Calculate total budget from lines (fallback to project budget_total if lines are empty)
    const budgetTotal = budgetLines.length > 0
      ? budgetLines.reduce((sum, line) => sum + Number(line.total || 0), 0)
      : Number(project.budget_total || 0);

    // Sum up posted incoming invoices linked to this project
    const invoices = await this.moveRepository.find({
      where: {
        project_id: id,
        move_type: 'in_invoice' as any,
        state: 'posted' as any,
      }
    });
    const budgetSpent = invoices.reduce((sum, inv) => sum + Number(inv.amount_total || 0), 0);

    // Calculate progress percentage based on completed tasks
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const taskCount = tasks.length;
    const progressPercentage = taskCount > 0
      ? Math.round((completedTasks / taskCount) * 100)
      : 0;

    return {
      budget_total: budgetTotal,
      budget_spent: budgetSpent,
      progress_pct: progressPercentage,
      tasks_total: taskCount,
      tasks_completed: completedTasks,
      tasks_pending: tasks.filter(t => t.status === 'pending' || !t.status).length,
      tasks_in_progress: tasks.filter(t => t.status === 'in_progress').length,
      tasks_blocked: tasks.filter(t => t.status === 'blocked').length,
    };
  }

  async getProjectStages(projectId: number) {
    return this.stageRepository.find({
      where: { project_id: projectId },
      order: { sequence: 'ASC' },
    });
  }

  async createProjectStage(projectId: number, createStageDto: any) {
    const stage = this.stageRepository.create({ ...createStageDto, project_id: projectId });
    return this.stageRepository.save(stage);
  }

  async getProjectTasks(projectId: number) {
    return this.taskRepository.find({ where: { project_id: projectId } });
  }

  async createProjectTask(projectId: number, createTaskDto: any) {
    const task = this.taskRepository.create({ ...createTaskDto, project_id: projectId });
    return this.taskRepository.save(task);
  }

  async updateTask(id: number, updateTaskDto: any) {
    await this.taskRepository.update(id, updateTaskDto);
    return this.taskRepository.findOne({ where: { id } });
  }

  async getProjectBudget(projectId: number) {
    return this.budgetRepository.find({ where: { project_id: projectId } });
  }

  async createProjectBudgetLine(projectId: number, createBudgetDto: any) {
    const line = this.budgetRepository.create({ ...createBudgetDto, project_id: projectId });
    return this.budgetRepository.save(line);
  }

  async updateBudgetLine(id: number, updateBudgetDto: any) {
    await this.budgetRepository.update(id, updateBudgetDto);
    return this.budgetRepository.findOne({ where: { id } });
  }

  async getProjectProgress(projectId: number) {
    return this.progressRepository.find({ where: { project_id: projectId } });
  }

  async createProjectProgress(projectId: number, createProgressDto: any) {
    const progress = this.progressRepository.create({ ...createProgressDto, project_id: projectId });
    return this.progressRepository.save(progress);
  }

  async submitProgress(id: number) {
    await this.progressRepository.update(id, { state: 'submitted' as any });
    return this.progressRepository.findOne({ where: { id } });
  }

  async approveProgress(id: number) {
    await this.progressRepository.update(id, { state: 'approved' as any });
    return this.progressRepository.findOne({ where: { id } });
  }

  async getProjectDocuments(projectId: number) {
    return this.documentRepository.find({ where: { project_id: projectId } });
  }

  async uploadProjectDocument(projectId: number, createDocumentDto: any) {
    // S3 integration logic should go here
    const doc = this.documentRepository.create({ ...createDocumentDto, project_id: projectId });
    return this.documentRepository.save(doc);
  }

  async deleteDocument(id: number) {
    await this.documentRepository.delete(id);
    return { message: 'Document deleted' };
  }

  async getProjectCashflow(projectId: number) {
    return { cashflow: [] };
  }
}
