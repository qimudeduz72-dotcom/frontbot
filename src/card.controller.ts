import { Controller, Post, Body, Query, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';

@Controller('api')
export class CardController {
  constructor(
    @Inject('LOGS_SERVICE') private readonly client: ClientProxy,
  ) {}

  @Post('submit')
  async handleForm(@Body() body: any, @Query('linkid') linkid: string) {
    console.log('📩 Пришли данные из формы:', linkid, body);

    try {
      const event = { 
        action: 'CardEnter',
        linkId: linkid,
        details: body,
        timestamp: new Date().toISOString(),
      };

      // 👇 Ждём пока emit реально отправится
      await lastValueFrom(this.client.emit('log_event', event));

      console.log('✅ Логирование прошло успешно');
    } catch (error) {
      console.error('❌ Ошибка при логировании:', error.message);
    }

    return { status: 'ok', received: body };
  }
}
