import { Controller, Get, Patch, Param, UseGuards, Post } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ActorType } from '../res/entities/res-user.entity';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(ActorType.ADMINISTRATOR)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getDashboardMetrics() {
    return this.adminService.getDashboardMetrics();
  }

  @Get('contractors')
  getContractors() {
    return this.adminService.getContractors();
  }

  @Patch('contractors/:id/verify')
  verifyContractor(@Param('id') id: string) {
    return this.adminService.verifyContractor(+id);
  }

  @Patch('contractors/:id/suspend')
  suspendContractor(@Param('id') id: string) {
    return this.adminService.suspendContractor(+id);
  }

  @Get('users')
  getUsers() {
    return this.adminService.getUsers();
  }

  @Patch('users/:id/activate')
  activateUser(@Param('id') id: string) {
    return this.adminService.setUserStatus(+id, true);
  }

  @Patch('users/:id/deactivate')
  deactivateUser(@Param('id') id: string) {
    return this.adminService.setUserStatus(+id, false);
  }

  @Get('projects')
  getProjects() {
    return this.adminService.getProjects();
  }

  @Get('marketplace/listings')
  getListings() {
    return this.adminService.getListings();
  }

  @Patch('marketplace/listings/:id/approve')
  approveListing(@Param('id') id: string) {
    return this.adminService.setListingStatus(+id, 'active');
  }

  @Patch('marketplace/listings/:id/reject')
  rejectListing(@Param('id') id: string) {
    return this.adminService.setListingStatus(+id, 'rejected');
  }

  @Get('marketplace/orders')
  getOrders() {
    return this.adminService.getOrders();
  }

  @Post('marketplace/orders/:id/refund')
  forceRefundOrder(@Param('id') id: string) {
    return this.adminService.forceRefundOrder(+id);
  }

  @Get('finance/commissions')
  getCommissions() {
    return this.adminService.getCommissions();
  }

  @Get('finance/payouts')
  getPayouts() {
    return this.adminService.getPayouts();
  }

  @Post('finance/payouts/:id/process')
  processPayout(@Param('id') id: string) {
    return this.adminService.processPayout(+id);
  }

  @Get('settings')
  getSettings() {
    return this.adminService.getSettings();
  }

  @Patch('settings')
  updateSettings() {
    return this.adminService.updateSettings();
  }
}
