import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ConfigService } from '@nestjs/config';

@Controller()
export class PhototoController {
  constructor(private configService: ConfigService) {}

  // ...другие методы...

  @Post('upload-photo')
  @UseInterceptors(FileInterceptor('photo', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + extname(file.originalname));
      },
    }),
  }))
  uploadPhoto(@UploadedFile() file: Express.Multer.File) {
  const host = this.configService.get('APP_HOST');
  return { url: `${host}/uploads/${file.filename}` };
}}