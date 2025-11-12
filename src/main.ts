import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as express from 'express';
import { waitForRabbitMQ } from './rabbitmq-connection';
import * as dotenv from 'dotenv';
dotenv.config();

async function bootstrap() {
  /*
  const rabbitUrl = process.env.REBIT
  console.log('🐰 REBIT from env:', rabbitUrl);
 
    if (!rabbitUrl) {
    console.error('❌ Environment variable REBIT is not set. Please check your .env file.');
    process.exit(1);
  }

  await waitForRabbitMQ(rabbitUrl);
  */
  const app = await NestFactory.create<NestExpressApplication>(AppModule,
    {logger: ['error', 'warn', 'log', 'debug', 'verbose'], }
  );
  
  // Указываем папку с шаблонами и движок EJS
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('hbs');
  app.useStaticAssets(join(__dirname, '..', 'uploads'),{
    prefix: '/uploads/',
  });
  app.useStaticAssets(join(__dirname, '..', 'public')); // папка, где лежит socket.js
  app.use('/chat', express.static(join(__dirname, '..', 'views', 'chat', 'dist')));


  await app.listen(3000);
}
bootstrap();
