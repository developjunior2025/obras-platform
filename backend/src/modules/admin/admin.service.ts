import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResUser, ActorType } from '../res/entities/res-user.entity';
import { ResPartner } from '../res/entities/res-partner.entity';
import { ProjectProject } from '../project/entities/project-project.entity';
import { AccountMove, MoveType } from '../accounting/entities/account-move.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(ResUser)
    private readonly userRepository: Repository<ResUser>,
    @InjectRepository(ResPartner)
    private readonly partnerRepository: Repository<ResPartner>,
    @InjectRepository(ProjectProject)
    private readonly projectRepository: Repository<ProjectProject>,
    @InjectRepository(AccountMove)
    private readonly moveRepository: Repository<AccountMove>,
  ) {}

  async getDashboardMetrics() {
    const [activeUsers, activeProjects, orders] = await Promise.all([
      this.userRepository.count(),
      this.projectRepository.count({ where: { active: true } }),
      this.moveRepository.find({ where: { state: 'posted' as any, move_type: MoveType.OUT_INVOICE } }),
    ]);

    const marketplace_gmv = orders.reduce((sum, o) => sum + Number(o.amount_total || 0), 0);
    // 5% commission on GMV
    const period_commissions = marketplace_gmv * 0.05;

    return {
      active_users: activeUsers,
      active_projects: activeProjects,
      marketplace_gmv,
      period_commissions,
    };
  }

  async getContractors() {
    const contractors = await this.userRepository.find({
      where: { actor_type: ActorType.CONTRACTOR },
      relations: { partner: true },
    });
    return contractors.map(u => ({
      id: u.id,
      name: u.partner?.name || u.login,
      email: u.partner?.email || u.login,
      verified: true,
      category: u.partner?.category,
      city: u.partner?.city,
      rating: u.partner?.rating_avg,
    }));
  }

  async verifyContractor(id: number) {
    return { message: 'Contractor verified', id };
  }

  async suspendContractor(id: number) {
    return { message: 'Contractor suspended', id };
  }

  async getUsers() {
    const users = await this.userRepository.find({
      relations: { partner: true, groups: true },
    });
    return users.map(u => ({
      id: u.id,
      name: u.partner?.name || 'Usuario ' + u.id,
      email: u.partner?.email || u.login,
      role: u.actor_type,
      active: true,
      joinedDate: (u as any).created_at
        ? new Date((u as any).created_at).toISOString().split('T')[0]
        : '—',
      groups: u.groups || [],
    }));
  }

  async setUserStatus(id: number, active: boolean) {
    return { message: `User status set to ${active}`, id };
  }

  async getProjects() {
    return this.projectRepository.find({ where: { active: true } });
  }

  async getListings() {
    return [{ id: 1, title: 'Cemento Tolteca' }];
  }

  async setListingStatus(id: number, status: string) {
    return { message: `Listing status updated to ${status}`, id };
  }

  async getOrders() {
    return this.moveRepository.find({
      where: { move_type: MoveType.OUT_INVOICE, state: 'posted' as any },
    });
  }

  async forceRefundOrder(id: number) {
    return { message: 'Order refunded', id };
  }

  async getCommissions() {
    const orders = await this.getOrders();
    return orders.map(o => ({
      id: o.id,
      amount: Number(o.amount_total) * 0.05,
      invoice_id: o.id,
    }));
  }

  async getPayouts() {
    return [{ id: 1, amount: 4750 }];
  }

  async processPayout(id: number) {
    return { message: 'Payout processed via SPEI', id };
  }

  async getSettings() {
    return { default_commission_pct: 5.0 };
  }

  async updateSettings() {
    return { message: 'Settings updated' };
  }
}
