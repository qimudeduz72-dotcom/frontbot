import { forwardRef, Module } from "@nestjs/common";
import { MyGateway } from "./gateway";

import { LogsModule } from '../logs.module';



@Module({
  providers: [MyGateway],
  imports: [forwardRef(() => LogsModule)],  // Используем forwardRef для избежания циклической зависимости
  exports: [MyGateway],
})
export class GatewayModule {}