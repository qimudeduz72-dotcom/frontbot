import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Указываем папку с шаблонами и движок EJS
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('hbs');
  app.useStaticAssets(join(__dirname, '..', 'uploads'),{
    prefix: '/uploads/',
  });
  app.useStaticAssets(join(__dirname, '..', 'public')); // папка, где лежит socket.js
  app.use('/chat', express.static(join(__dirname, '..', 'views', 'chat', 'dist')));
  app.useStaticAssets(join(__dirname, '..', 'chat/dist'), {
  prefix: '/chat/'
  });

  await app.listen(3000);
}
bootstrap();
