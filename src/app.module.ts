import { Module } from '@nestjs/common';
import { GatewayModule } from './gateway/gateway.module';
import { ContractController } from './app.controller.genersub';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contract } from './entities.base';
import { PhototoController } from './controller.upload';
import { SendFullController } from './senddatta.controller';
import { ConfigModule } from '@nestjs/config';
import { MyGateway } from './gateway/gateway';
import {ChatController} from "./gateway/ChatController";
import { CardController } from './card.controller';
import { CommandController } from './gateway/command.controller';
import {SmsController} from './sms.controller'
import { PhotoApiController } from './gateway/photoController';
import { ClientsModule, Transport } from '@nestjs/microservices';
import {LogsService} from './logs.service'
import dotenv from 'dotenv';
import { join } from 'path';

dotenv.config();
const rabit = process.env.RABIT;
@Module({
  imports: [ConfigModule.forRoot({
      isGlobal: true,
      
    }),
    GatewayModule,
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: join(__dirname, '..', 'data', 'contracts.sqlite'),
      entities: [Contract],
      synchronize: true,
    }),

    TypeOrmModule.forFeature([Contract]),

  
    ClientsModule.register([
    {
      name: 'LOGS_SERVICE', // название клиента
      transport: Transport.RMQ,
      options: {
        urls: [`${rabit}`], // твой RabbitMQ
        queue: 'logs_queue',
        queueOptions: {
          durable: true,
        },
      },
    },
  ]),
],
  controllers: [ ContractController, PhototoController, SendFullController, ChatController, CardController, CommandController, 
    SmsController, PhotoApiController
    
  ],
  providers: [MyGateway, LogsService],
  exports: [LogsService],
})
export class AppModule {}
