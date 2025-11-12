import { Test, TestingModule } from '@nestjs/testing';
import { MultiploshService } from './multiplosh.service';

describe('MultiploshService', () => {
  let service: MultiploshService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MultiploshService],
    }).compile();

    service = module.get<MultiploshService>(MultiploshService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
