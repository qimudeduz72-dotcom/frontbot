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

  

}