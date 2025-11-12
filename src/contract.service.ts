import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract } from './entities.base';
import { nanoid } from 'nanoid';  // nanoid для генерации короткого идентификатора
import { diskStorage } from 'multer';
import { extname } from 'path';
import * as dotenv from 'dotenv';

dotenv.config();
const firstserverip = process.env.FIRSTSERVERIP;

@Injectable()
export class ContractService {
  constructor(
    @InjectRepository(Contract)
    private contractRepo: Repository<Contract>,
  ) {}

  // Создание контракта с загрузкой фото
  async createContractWithFile(
    file: Express.Multer.File,
    contractId: string,
    price: string,
    address: string,
    name: string,
    userId: string,
    plosh?: string,
  ): Promise<{ url: string; userId: string }> {
    // Сохраняем фото и генерируем путь
    const photoUrl = `/uploads/${file.filename}`;

    // Создаем новый контракт
    const contract = this.contractRepo.create({
      contractId,
      price,
      address,
      name,
      photoUrl,
      shortlinkid: nanoid(8),
      plosh: plosh || null,  
    });

    // Сохраняем контракт в базе данных
    await this.contractRepo.save(contract);

    // Возвращаем ссылку на контракт
    return { 
      url: `http://${firstserverip}/${contract.shortlinkid}`,
      userId,
    };
  }

  // Создание контракта без загрузки фото
  async createContract(
    contractId: string,
    price: string,
    address: string,
    name: string,
    photoUrl: string,
  ): Promise<{ url: string }> {
    // Создаем новый контракт
    const contract = this.contractRepo.create({
      contractId,
      price,
      address,
      name,
      photoUrl,
      shortlinkid: nanoid(8), // Генерация короткого ID для контракта
    });

    // Сохраняем контракт в базе данных
    await this.contractRepo.save(contract);

    // Возвращаем ссылку на контракт
    return { url: `http://${firstserverip}/${contract.shortlinkid}` };
  }

  // Получение контракта по короткому ID
  async getContractByShortlink(shortlinkid: string): Promise<Contract> {
    const contract = await this.contractRepo.findOneBy({ shortlinkid });

    // Если контракт не найден, выбрасываем ошибку
    if (!contract) {
      throw new NotFoundException(`Contract with linkid "${shortlinkid}" not found`);
    }

    return contract;
  }

  // Удаление контракта по короткому ID
  async deleteContract(shortlinkid: string): Promise<void> {
    const contract = await this.getContractByShortlink(shortlinkid);

    // Удаляем контракт
    await this.contractRepo.remove(contract);
  }
}
