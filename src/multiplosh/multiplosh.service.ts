import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Newcontract } from './newcontract.entity';

@Injectable()
export class MultiploshService {
  constructor(
    @InjectRepository(Newcontract)
    private contractRepository: Repository<Newcontract>,
  ) {}


async createContract(contractData: {
  plosh: string;
  contractId: string;
  price: string;
  address: string;
  name: string;
  photoUrl: string;
}): Promise<string> {
  const newContract = this.contractRepository.create(contractData); // Передаем весь объект
  await this.contractRepository.save(newContract);
  return newContract.shortlinkid;
}  
    
  // Метод для удаления контракта по shortlinkid
  async deleteContract(shortlinkid: string): Promise<void> {
    const result = await this.contractRepository.delete({ shortlinkid });
    if (result.affected === 0) {
      throw new Error('Contract not found');
    }
  }

  // Метод для поиска контракта по shortlinkid
  async getContractById(shortlinkid: string): Promise<Newcontract | null> {
    console.log("ee")
    return await this.contractRepository.findOne({ where: { shortlinkid } });
  }
}
