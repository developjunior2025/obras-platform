import { Controller, Get, Post, Body, Param, Patch, UseGuards } from '@nestjs/common';
import { PurchaseService } from './purchase.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('purchase')
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Get('requisitions')
  getRequisitions() {
    return this.purchaseService.getRequisitions();
  }

  @Post('requisitions')
  createRequisition(@Body() createReqDto: any) {
    return this.purchaseService.createRequisition(createReqDto);
  }

  @Get('requisitions/:id')
  getRequisitionById(@Param('id') id: string) {
    return this.purchaseService.getRequisitionById(+id);
  }

  @Patch('requisitions/:id/approve')
  approveRequisition(@Param('id') id: string) {
    return this.purchaseService.approveRequisition(+id);
  }

  @Get('orders')
  getPurchaseOrders() {
    return this.purchaseService.getPurchaseOrders();
  }

  @Post('orders')
  createPurchaseOrder(@Body() createOrderDto: any) {
    return this.purchaseService.createPurchaseOrder(createOrderDto);
  }

  @Get('orders/:id')
  getOrderById(@Param('id') id: string) {
    return this.purchaseService.getOrderById(+id);
  }

  @Patch('orders/:id/confirm')
  confirmOrder(@Param('id') id: string) {
    return this.purchaseService.confirmOrder(+id);
  }
}
