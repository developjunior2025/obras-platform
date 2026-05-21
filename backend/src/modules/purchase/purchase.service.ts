import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PurchaseRequisition, RequisitionState } from './entities/purchase-requisition.entity';
import { PurchaseRequisitionLine } from './entities/purchase-requisition-line.entity';
import { PurchaseOrder, PurchaseOrderState } from './entities/purchase-order.entity';
import { PurchaseOrderLine } from './entities/purchase-order-line.entity';

@Injectable()
export class PurchaseService {
  constructor(
    @InjectRepository(PurchaseRequisition)
    private readonly reqRepository: Repository<PurchaseRequisition>,
    @InjectRepository(PurchaseRequisitionLine)
    private readonly reqLineRepository: Repository<PurchaseRequisitionLine>,
    @InjectRepository(PurchaseOrder)
    private readonly orderRepository: Repository<PurchaseOrder>,
    @InjectRepository(PurchaseOrderLine)
    private readonly orderLineRepository: Repository<PurchaseOrderLine>,
  ) {}

  async getRequisitions() {
    return this.reqRepository.find();
  }

  async createRequisition(createReqDto: any) {
    const req = this.reqRepository.create(createReqDto);
    return this.reqRepository.save(req);
  }

  async getRequisitionById(id: number) {
    const req = await this.reqRepository.findOne({ where: { id } });
    if (!req) throw new NotFoundException();
    return req;
  }

  async approveRequisition(id: number) {
    await this.reqRepository.update(id, { state: RequisitionState.APPROVED });
    return this.getRequisitionById(id);
  }

  async getPurchaseOrders() {
    return this.orderRepository.find();
  }

  async createPurchaseOrder(createOrderDto: any) {
    const order = this.orderRepository.create(createOrderDto);
    return this.orderRepository.save(order);
  }

  async getOrderById(id: number) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException();
    return order;
  }

  async confirmOrder(id: number) {
    await this.orderRepository.update(id, { state: PurchaseOrderState.PURCHASE });
    return this.getOrderById(id);
  }
}
