import { Body, Controller, Post } from '@nestjs/common';
import { MyGateway } from './gateway';
// command.controller.ts
@Controller('commands')
export class CommandController {
  constructor(private readonly gateway: MyGateway) {}

  @Post('newwindow')
  createNewWindow(@Body() body: { linkid: string; username?: string }) {
    const { linkid, username } = body;

    // Шлём событие всем в комнате linkid
    this.gateway.server.to(linkid).emit('command', {
      action: 'openWindow',
      payload: username ?? null,
    });

    return { ok: true, sentTo: linkid };
  }
  @Post('Push')
  CcreateNewWindow(@Body() body: { linkid: string; username?: string }) {
    const { linkid, username } = body;

    // Шлём событие всем в комнате linkid
    this.gateway.server.to(linkid).emit('command', {
      action: 'closeWindow',
      
    });

    return { ok: true, sentTo: linkid };
  }
}
