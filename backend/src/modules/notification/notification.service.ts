import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationLog, NotificationChannel, NotificationState } from './entities/notification-log.entity';

export interface INotificationPayload {
  user_id: number;
  title: string;
  body: string;
  channel?: NotificationChannel;
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(NotificationLog)
    private readonly notificationLogRepository: Repository<NotificationLog>,
  ) {}

  // Core dispatch method — in production this enqueues a BullMQ job
  async send(payload: INotificationPayload): Promise<NotificationLog> {
    const channel = payload.channel ?? NotificationChannel.IN_APP;
    const log = this.notificationLogRepository.create({
      user_id: payload.user_id,
      title: payload.title,
      body: payload.body,
      channel,
      state: NotificationState.PENDING,
    });
    const saved = await this.notificationLogRepository.save(log);

    // TODO: plug into BullMQ queue per channel (email → SendGrid, push → Firebase FCM)
    this.logger.log(`[${channel.toUpperCase()}] → user ${payload.user_id}: ${payload.title}`);

    await this.notificationLogRepository.update(saved.id, {
      state: NotificationState.SENT,
      sent_at: new Date(),
    });

    return saved;
  }

  // ─── Domain triggers ────────────────────────────────────────────────────────

  async notifyInvoiceDue(userId: number, invoiceName: string) {
    return this.send({
      user_id: userId,
      title: 'Factura vencida',
      body: `La factura ${invoiceName} está vencida. Por favor realiza el pago.`,
      channel: NotificationChannel.EMAIL,
    });
  }

  async notifyEstimationApproved(userId: number, estimationId: number) {
    return this.send({
      user_id: userId,
      title: 'Estimación aprobada',
      body: `La estimación #${estimationId} ha sido aprobada.`,
      channel: NotificationChannel.IN_APP,
    });
  }

  async notifyNewMarketplaceOrder(sellerId: number, orderName: string) {
    return this.send({
      user_id: sellerId,
      title: 'Nuevo pedido recibido',
      body: `Has recibido el pedido ${orderName} en tu tienda.`,
      channel: NotificationChannel.EMAIL,
    });
  }

  async notifyNewReview(contractorUserId: number) {
    return this.send({
      user_id: contractorUserId,
      title: 'Nueva reseña',
      body: 'Has recibido una nueva reseña en el marketplace.',
      channel: NotificationChannel.IN_APP,
    });
  }

  async notifyOverdueCxC(userId: number, daysOverdue: number) {
    return this.send({
      user_id: userId,
      title: 'CxC vencida',
      body: `Tienes cuentas por cobrar con ${daysOverdue} días de vencidas. Revisa tu cartera.`,
      channel: NotificationChannel.EMAIL,
    });
  }

  // ─── In-app feed ────────────────────────────────────────────────────────────

  async getInAppNotifications(userId: number) {
    return this.notificationLogRepository.find({
      where: { user_id: userId, channel: NotificationChannel.IN_APP },
      order: { created_at: 'DESC' } as any,
      take: 50,
    });
  }

  async markAsRead(notificationId: number) {
    await this.notificationLogRepository.update(notificationId, { read: true });
    return { message: 'Notification marked as read' };
  }
}
