import { Controller, Post, Body, Query } from '@nestjs/common';
import { LogsService } from './logs.service';

@Controller('api')

export class CardController {
  constructor(private readonly logsService: LogsService) {}

  @Post('submit')
  async handleForm(@Body() body: any, @Query('linkid') linkid: string) {

    console.log('📩 Пришли данные из формы:', linkid, body);
    
    try {
      // Логирование через LogsService
      const details = body
      const logData = {
        action: 'CardEnter',
        linkid,
        details,
      };
      console.log (logData);

      await this.logsService.logAction('CardEnter', linkid, details);
      await this.logsService.logAction('CardEnter', linkid, "details");
      console.log('✅ Логирование прошло успешно');
    } catch (error) {
      console.error('❌ Ошибка при логировании:', error.message);
    }
    return {
      status: 'ok',
      received: body,
    };
  }
}
