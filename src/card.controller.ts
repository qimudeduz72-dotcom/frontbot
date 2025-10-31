import { Controller, Post, Body, Query } from '@nestjs/common';
import { LogsService } from './logs.service';

@Controller('api')

export class CardController {
  constructor(private readonly logsService: LogsService) {}

  @Post('submit')
  handleForm(@Body() body: any, @Query('linkid') linkid: string) {
    console.log('📩 Пришли данные из формы:', linkid, body);
    this.logsService.logAction('CardEnter', linkid, body);
    return {
      status: 'ok',
      received: body,
    };
  }
}
