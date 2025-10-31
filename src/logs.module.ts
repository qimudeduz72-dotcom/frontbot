// src/logs.module.ts
import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { LogsService } from './logs.service';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';



@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'LOGS_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://localhost:5672'], // или твой URL RabbitMQ
          queue: 'logs_queue',
          queueOptions: {
            durable: true,
          },
        },
      },
    ]),
      ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    ],
  providers: [LogsService],
  exports: [LogsService], // 👈 ОБЯЗАТЕЛЬНО экспортируем
})
export class LogsModule {}
