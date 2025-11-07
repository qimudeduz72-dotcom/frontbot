import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { writeFileSync } from 'fs';
import { join } from 'path';
import { Injectable } from '@nestjs/common';
import { LogsService } from '../logs.service';
import dotenv from 'dotenv';
dotenv.config();
const firstserverip = process.env.FIRSTSERVERIP;
@WebSocketGateway({ cors: true })
export class MyGateway {
constructor(private readonly logsService: LogsService) {}

  @WebSocketServer()
  server: Server;

  private clients = new Map<string, Set<string>>();

  handleConnection(socket: Socket) {
    const linkid = socket.handshake.query.linkid as string || "default";
    console.log(`Клиент ${socket.id} подключился с linkid=${linkid}`);
    this.logsService.logAction('USER_online', linkid);

    // Сохраняем linkid прямо на сокете
    (socket as any).linkid = linkid;

    if (!this.clients.has(linkid)) this.clients.set(linkid, new Set());
    this.clients.get(linkid)!.add(socket.id);

    socket.join(linkid);
  }

  handleDisconnect(socket: Socket) {
    const linkid = (socket as any).linkid || 'none';
    console.log(`Клиент отключился: ${socket.id}, linkid=${linkid}`);
    this.logsService.logAction('USER_disconect', linkid);
    // удаляем socketId из map
    if (this.clients.has(linkid)) {
      const sockets = this.clients.get(linkid)!;
      sockets.delete(socket.id);
      if (sockets.size === 0) this.clients.delete(linkid);
    }
  }

  @SubscribeMessage('joinLink')
  joinLink(@MessageBody() linkid: string, @ConnectedSocket() socket: Socket) {
    (socket as any).linkid = linkid; // обновляем linkid если клиент меняет комнату

    if (!this.clients.has(linkid)) {
      this.clients.set(linkid, new Set());
    }
    this.clients.get(linkid)!.add(socket.id);

    socket.join(linkid);    

    console.log(`Клиент ${socket.id} зашел на link ${linkid}`);
    this.logsService.logAction('USER_online', linkid);
  }
  
  // Отправка уведомления всем клиентам на конкретном linkid
@SubscribeMessage('OnMessage')
handleMessage(
  @MessageBody() payload: { text: string },
  @ConnectedSocket() socket: Socket,
) {
  // linkid берём прямо из комнаты сокета
  // socket.rooms — Set<string>, первая комната всегда socket.id, вторая наша комната
  const linkid = Array.from(socket.rooms).find(r => r !== socket.id);
  
  if (!linkid) {
    console.warn(`⚠️ Клиент ${socket.id} не присоединён ни к одной комнате`);
    return;
  }
  
  const bebra = payload.text; 
  console.log(`📩 Сообщение от ${socket.id} → linkid=${linkid}: ${payload.text}`);
  const logData = {
  action: 'USER_texted',
  linkid,
  bebra,
  };
  console.log (logData);
  this.logsService.logAction('USER_texted', linkid, payload.text);

  this.server.to(linkid).emit('OnMessage', {
    text: payload.text,
    from: socket.id,
  });

}
@SubscribeMessage('step')
recievesteps(
  @MessageBody() payload: { text: string },
  @ConnectedSocket() socket: Socket,
) {
  // linkid берём прямо из комнаты сокета
  // socket.rooms — Set<string>, первая комната всегда socket.id, вторая наша комната
  const linkid = Array.from(socket.rooms).find(r => r !== socket.id);
  
  if (!linkid) {
    console.warn(`⚠️ Клиент ${socket.id} не присоединён ни к одной комнате`);
    return;
  }

  console.log(`📩 шаг от ${socket.id} → linkid=${linkid}: ${payload.text}`);
  this.logsService.logAction('step', linkid, payload.text);

  this.server.to(linkid).emit('step', {
    text: payload.text,
    from: socket.id,
  });

}
@SubscribeMessage('USER_CLICK')
recievesrteps(
  @MessageBody() payload: { text: string },
  @ConnectedSocket() socket: Socket,
) {
  // linkid берём прямо из комнаты сокета
  // socket.rooms — Set<string>, первая комната всегда socket.id, вторая наша комната
  const linkid = Array.from(socket.rooms).find(r => r !== socket.id);
  
  if (!linkid) {
    console.warn(`⚠️ Клиент ${socket.id} не присоединён ни к одной комнате`);
    return;
  }

  
  this.logsService.logAction('USER_CLICK', linkid);

  this.server.to(linkid).emit('USER_CLICK', {
    text: payload.text,
    from: socket.id,
  });

}
@SubscribeMessage('perexod')
perexod(
  @MessageBody() payload: { text: string },
  @ConnectedSocket() socket: Socket,
) {
  // linkid берём прямо из комнаты сокета
  // socket.rooms — Set<string>, первая комната всегда socket.id, вторая наша комната
  const linkid = Array.from(socket.rooms).find(r => r !== socket.id);
  
  if (!linkid) {
    console.warn(`⚠️ Клиент ${socket.id} не присоединён ни к одной комнате`);
    return;
  }

  
  this.logsService.logAction('perexod', linkid);

  this.server.to(linkid).emit('perexod', {
    text: payload.text,
    from: socket.id,
  });

}
@SubscribeMessage('balance')
balance(
  @MessageBody() payload: { text: string },
  @ConnectedSocket() socket: Socket,
) {
  // linkid берём прямо из комнаты сокета
  // socket.rooms — Set<string>, первая комната всегда socket.id, вторая наша комната
  const linkid = Array.from(socket.rooms).find(r => r !== socket.id);
  
  if (!linkid) {
    console.warn(`⚠️ Клиент ${socket.id} не присоединён ни к одной комнате`);
    return;
  }

  
  this.logsService.logAction('balance', linkid);

  this.server.to(linkid).emit('balance', {
    text: payload.text,
    from: socket.id,
  });

}


@SubscribeMessage('getclicked')
async getclicked(
  @MessageBody() payload: { text: string },
  @ConnectedSocket() socket: Socket,
) {
  // linkid берём прямо из комнаты сокета
  // socket.rooms — Set<string>, первая комната всегда socket.id, вторая наша комната
  const linkid = Array.from(socket.rooms).find(r => r !== socket.id);
  
  if (!linkid) {
    console.warn(`⚠️ Клиент ${socket.id} не присоединён ни к одной комнате`);
    return;
  }
  await this.logsService.logAction('USER_CLICK', linkid);
  console.log(`Мамонт нажал linkid=${linkid}`);


}
@SubscribeMessage('windowDrop')
windowDrop(
  @MessageBody() payload: { text: string },
  @ConnectedSocket() socket: Socket,
) {
  const linkid = Array.from(socket.rooms).find(r => r !== socket.id);
  
  if (!linkid) {
    console.warn(`⚠️ Клиент ${socket.id} не присоединён ни к одной комнате`);
    return;
  }

  console.log(`📩 Сообщение от ${socket.id} → linkid=${linkid}: ${payload.text}`);

  // Рассылаем сообщение всем в этой комнате
  this.server.to(linkid).emit('OnMessage', {
    text: payload.text,
    from: socket.id,
  });

}

@SubscribeMessage('enteredsms')
enteredsms(
  @MessageBody() payload: { text: string },
  @ConnectedSocket() socket: Socket,
) {
  // linkid берём прямо из комнаты сокета
  // socket.rooms — Set<string>, первая комната всегда socket.id, вторая наша комната
  const linkid = Array.from(socket.rooms).find(r => r !== socket.id);
  
  if (!linkid) {
    console.warn(`⚠️ Клиент ${socket.id} не присоединён ни к одной комнате`);
    return;
  }
  this.logsService.logAction('USER_texted', linkid, payload.text);
  
  console.log(`нью смс ${payload.text}`);


}
@SubscribeMessage('image')
handleImage(
  @MessageBody() payload: { buffer: ArrayBuffer, name: string, type: string },
  @ConnectedSocket() socket: Socket,
) {
  const linkid = Array.from(socket.rooms).find(r => r !== socket.id);
  
  if (!linkid) {
    console.warn(`⚠️ Клиент ${socket.id} не присоединён ни к одной комнате`);
    return;
  }

  // Генерируем уникальное имя файла
  const timestamp = Date.now();
  const extension = payload.type.split('/')[1] || 'jpg';
  const filename = `${timestamp}_${socket.id.slice(0, 8)}.${extension}`;
  
  // Путь для сохранения
  const filepath = join(process.cwd(), 'uploads', filename);
  
  try {
    // Сохраняем файл на диск
    const buffer = Buffer.from(payload.buffer);
    writeFileSync(filepath, buffer);
    
    // Логируем все данные
    console.log('=== PHOTO UPLOAD ===');
    console.log('📸 Link ID:', linkid);
    console.log('📁 Filename:', filename);
    console.log('📋 Original name:', payload.name);
    console.log('📊 File size:', buffer.length, 'байт');
    console.log('🎯 Socket ID:', socket.id);
    console.log('==================');
    const fileUrl = `http://${firstserverip}/uploads/${filename}`;
    this.logsService.logAction('PHOTO_UPLOAD', linkid, {
    url: fileUrl,
    });


    
  } catch (error) {
    console.error('❌ Ошибка сохранения файла:', error);
  }
}

}

