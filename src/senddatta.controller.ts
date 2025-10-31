import { Controller, Post, UploadedFile, UseInterceptors, Body, Inject, forwardRef } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract } from './entities.base';
import dotenv from 'dotenv';
dotenv.config();
const firstserverip = process.env.FIRSTSERVERIP;
@Controller()
export class SendFullController {
  constructor(
    @InjectRepository(Contract)
    private contractRepo: Repository<Contract>,
  ) {}

  @Post('send-full')
  @UseInterceptors(FileInterceptor('photo', {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + extname(file.originalname));
      },
    }),
  }))
  async sendFull(
    @UploadedFile() file: Express.Multer.File,
    @Body('id') contractId: string,
    @Body('price') price: string,
    @Body('address') address: string,
    @Body('name') name: string,
    @Body('userid') userId: string,
  ) {
    // 1. Сохраняем фото и получаем url
    const photoUrl = `/uploads/${file.filename}`;

    // 2. Создаём контракт с этим url
    const contract = this.contractRepo.create({ contractId, price, address, name, photoUrl });
    await this.contractRepo.save(contract);

    // 3. Возвращаем ссылку на контракт
    return { url: `http://${firstserverip}/contract/${contract.linkid}`, userId  };
  }
}