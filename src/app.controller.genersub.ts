import { Controller, Get, Post, Body, Param, Query, Render, Delete, NotFoundException  } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract } from './entities.base';

import dotenv from 'dotenv';
dotenv.config();
const firstserverip = process.env.FIRSTSERVERIP;
@Controller()
export class ContractController {
  constructor(
    @InjectRepository(Contract)
    private contractRepo: Repository<Contract>,
  ) {}

  @Post('contract')
  async getContractUrl(@Body('id') contractId: string, @Body('price') price: string, @Body('address') address: string, @Body('name') name: string, @Body('photoUrl') photoUrl: string) {
    const contract = this.contractRepo.create({ contractId, price, address, name, photoUrl });
    await this.contractRepo.save(contract);
    return { url: `http://${firstserverip}/contract/${contract.linkid}` };
  }

  @Get('contract/:linkid')
  @Render('get/87YY72FG51H22/index')
  async renderContract(@Param('linkid') linkid: string) {
    const contract = await this.contractRepo.findOneBy({ linkid });
    if (!contract) {
      throw new NotFoundException(`Contract with linkid "${linkid}" not found`);
    }
    return { contractId: contract.contractId, price: contract.price, address: contract.address, name: contract.name, photoUrl: contract.photoUrl };
  }
  @Delete('contract/:linkid')
  async deleteContract(@Param('linkid') linkid: string) {
    const contract = await this.contractRepo.findOneBy({ linkid });
    if (!contract) {
      throw new NotFoundException(`Contract with linkid ${linkid} not found`);
    }
    await this.contractRepo.remove(contract);
    return { message: `Contract with linkid ${linkid} deleted successfully` };
  }
}