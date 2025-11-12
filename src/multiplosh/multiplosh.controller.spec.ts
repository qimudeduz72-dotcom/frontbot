import { Test, TestingModule } from '@nestjs/testing';
import { MultiploshController } from './multiplosh.controller';
import { MultiploshService } from './multiplosh.service';

describe('MultiploshController', () => {
  let controller: MultiploshController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MultiploshController],
      providers: [MultiploshService],
    }).compile();

    controller = module.get<MultiploshController>(MultiploshController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
