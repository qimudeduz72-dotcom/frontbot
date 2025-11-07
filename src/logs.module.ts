// src/logs.module.ts
import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { LogsService } from './logs.service';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import dotenv from 'dotenv';
import { MyGateway } from './gateway/gateway';
import { GatewayModule } from './gateway/gateway.module';
dotenv.config();
const rabit = process.env.REBIT


@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'LOGS_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: [`${rabit}`], // или твой URL RabbitMQ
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
    }), GatewayModule
    ],
  providers: [LogsService, MyGateway],
  exports: [LogsService], // 👈 ОБЯЗАТЕЛЬНО экспортируем
})
export class LogsModule {}
