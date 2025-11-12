import { 
  Controller, 
  Post, 
  UploadedFile, 
  UseInterceptors, 
  Body, 
  Render, 
  forwardRef, 
  Get, 
  Delete, 
  Param,
  Res // Добавили для работы с ответом
} from '@nestjs/common';
import type { Response } from 'express'; // Используем import type
import { MultiploshService } from './multiplosh.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';


import dotenv from 'dotenv';
dotenv.config();
const firstserverip = process.env.FIRSTSERVERIP;


@Controller()
export class MultiploshController {
  constructor(private readonly contractService: MultiploshService
    
  ) {}
private readonly templateConfig = {
  ITSUB: 'get/87YY72FG51H22/index', // Убрали начальный слэш
  EStodocoleccion: 'todocoleccion-es/get/65XD46QH59F93/index',
  // Добавляйте новые шаблоны здесь
  // NEWTYPE: 'get/newtype/index',
};


  // Создание нового контракта
  @Post('contract1')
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
    @Body('contractId') contractId: string,
    @Body('price') price: string,
    @Body('address') address: string,
    @Body('name') name: string,
    @Body('userId') userId: string,
    @Body('plosh') plosh: string,
  ) {
    // 1. Сохраняем фото и получаем url
     const photoUrl = `/uploads/${file.filename}`; 
    console.log(contractId,
      price,
      address,
      name,
      plosh,
      photoUrl)
      
    // 2. Создаем контракт и получаем shortlinkid
    const shortlinkid = await this.contractService.createContract({
      contractId,
      price,
      address,
      name,
      plosh,
      photoUrl,
    });

    // 3. Формируем ссылку на контракт
    const contractUrl = `http://${firstserverip}/${shortlinkid}`;

    // 4. Возвращаем ссылку на контракт и userId
    return { contractUrl };

    }
    

  @Delete('contract/:shortlinkid')
  async delete(@Param('shortlinkid') shortlinkid: string): Promise<void> {
    return this.contractService.deleteContract(shortlinkid);
  }

  @Get(':shortlinkid')
  async bebe(@Param('shortlinkid') shortlinkid: string, @Res() res: Response) {
    const contract = await this.contractService.getContractById(shortlinkid);
    
    if (!contract) {
      return res.status(404).send('Контракт не найден');
    }

    const templatePath = this.getTemplatePath(contract.plosh);

    if (templatePath) {
      // Если есть шаблон для этого типа - рендерим
      return res.render(templatePath, {
        contractId: contract.contractId,
        price: contract.price,
        address: contract.address,
        name: contract.name,
        photoUrl: contract.photoUrl,
        plosh: contract.plosh
      });
    } else {
      // Если шаблона нет - возвращаем JSON
      return res.json({ 
        plosh: contract.plosh, 
        message: 'Шаблон для этого типа не найден' 
      });
    }
  }

  // Функция для получения пути к шаблону
  private getTemplatePath(caseType: string): string | null {
    return this.templateConfig[caseType] || null;
  }
    
  }
