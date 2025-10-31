import { Module } from "@nestjs/common";
import { MyGateway } from "./gateway";

import { LogsModule } from '../logs.module';



@Module({
    providers: [MyGateway, ], 
    imports: [LogsModule]
})
export class GatewayModule {}