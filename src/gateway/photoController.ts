import {
  Controller,
  Post,
  Body,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { MyGateway } from './gateway';

@Controller('api') // все маршруты начинаются с /api
export class PhotoApiController {
  constructor(private readonly chatGateway: MyGateway) {}

  @Post('send-photo') // POST /api/send-photo
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: './uploads', // куда сохраняем
        filename: (req, file, cb) => {
          const timestamp = Date.now();
          const extension = file.originalname.split('.').pop();
          const filename = `${timestamp}_api.${extension}`;
          cb(null, filename);
        },
      }),
    }),
  )
  async sendPhoto(
    @UploadedFile() file: Express.Multer.File,
    @Body('linkid') linkid: string,
  ) {
    if (!file) {
      return { error: 'Файл не загружен' };
    }

    if (!linkid) {
      return { error: 'linkid обязателен' };
    }

    console.log('=== API PHOTO SEND ===');
    console.log('📸 Link ID:', linkid);
    console.log('📁 Filename:', file.filename);
    console.log('📋 Original name:', file.originalname);
    console.log('📊 File size:', file.size, 'байт');
    console.log('==================');

    // 👉 Отправляем фото в комнату WebSocket по linkid
    this.chatGateway.server.to(linkid).emit('image', {
      filename: file.filename,
      originalName: file.originalname,
      type: file.mimetype,
      from: 'api',
      linkid,
    });

    return {
      success: true,
      filename: file.filename,
      linkid,
      message: 'Фото отправлено в чат',
    };
  }
}
