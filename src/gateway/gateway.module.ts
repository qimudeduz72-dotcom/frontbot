import { forwardRef, Module } from "@nestjs/common";
import { MyGateway } from "./gateway";

import { LogsModule } from '../logs.module';
import { ChatController } from "./ChatController";
import { PhotoApiController } from "./photoController";
import { SmsController } from "src/sms.controller";
import { CardController } from "src/card.controller";
import { CommandController } from "./command.controller";



@Module({
  providers: [MyGateway],
  imports: [forwardRef(() => LogsModule)],  // Используем forwardRef для избежания циклической зависимости
  exports: [MyGateway],
  controllers: [ChatController, CardController, CommandController, 
    SmsController, PhotoApiController]
})
export class GatewayModule {}