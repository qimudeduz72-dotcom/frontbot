import { Module } from '@nestjs/common';
import { MultiploshService } from './multiplosh.service';
import { MultiploshController } from './multiplosh.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Newcontract } from './newcontract.entity';

@Module({
  controllers: [MultiploshController],
  providers: [MultiploshService],
  imports:[TypeOrmModule.forFeature([Newcontract]),]
})
export class MultiploshModule {}
