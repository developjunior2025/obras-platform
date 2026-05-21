import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/chat' })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);
  private connectedUsers = new Map<string, number>(); // socketId → userId

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.connectedUsers.delete(client.id);
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('auth')
  handleAuth(
    @MessageBody() data: { userId: number },
    @ConnectedSocket() client: Socket,
  ) {
    this.connectedUsers.set(client.id, data.userId);
    client.join(`user:${data.userId}`);
    return { event: 'auth:ok', data: { userId: data.userId } };
  }

  @SubscribeMessage('message:send')
  async handleSendMessage(
    @MessageBody()
    data: { conversationId: number; senderId: number; recipientId: number; body: string },
    @ConnectedSocket() client: Socket,
  ) {
    const payload = {
      conversationId: data.conversationId,
      senderId: data.senderId,
      body: data.body,
      sentAt: new Date().toISOString(),
    };

    // Emit to recipient in real time
    this.server.to(`user:${data.recipientId}`).emit('message:new', payload);

    // Echo confirmation to sender
    client.emit('message:sent', payload);

    // TODO: persist to DB via MarketplaceService.sendMessage()
    return payload;
  }

  @SubscribeMessage('message:read')
  handleMarkRead(
    @MessageBody() data: { conversationId: number; userId: number },
    @ConnectedSocket() client: Socket,
  ) {
    // TODO: call notificationService.markAsRead(messageId)
    this.logger.log(`User ${data.userId} read conversation ${data.conversationId}`);
    client.emit('message:read:ok', { conversationId: data.conversationId });
  }
}
