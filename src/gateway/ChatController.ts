import { Body, Controller, Post } from '@nestjs/common';
import { MyGateway } from './gateway'; // путь к твоему файлу с MyGateway

@Controller('api/chat')
export class ChatController {
  constructor(private readonly gateway: MyGateway) {}

  @Post('send')
  sendMessage(@Body() body: { linkid: string; text: string }) {
    const { linkid, text } = body;

    // Отправляем сообщение всем клиентам в комнате linkid
    this.gateway.server.to(linkid).emit('OnMessage', {
      text,
      from: 'Server',
    });

    return { success: true, linkid, text };
  }
  
}
