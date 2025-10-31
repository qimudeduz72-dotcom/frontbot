// src/app.controller.ts
import { Controller, Post, Body, UseInterceptors, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { LogsService } from './logs.service';

class SubmitCodeDto {
  smsCode: string; 
  linkId: string;
}

@Controller('api')
export class SmsController {
  constructor(private readonly logsService: LogsService) {}
  @Post('submit-code')
  @UseInterceptors(FileInterceptor('file')) // даже если файла нет, multer подключает form-data парсер
  submitCode(@Body() body: any, @Query('linkId') linkId: string) {
    console.log('📩 body:', body);
    this.logsService.logAction('SMS', linkId, body);
    return body;
    
  }
  
}

  