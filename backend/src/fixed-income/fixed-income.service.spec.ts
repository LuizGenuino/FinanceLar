import { Test, TestingModule } from '@nestjs/testing';
import { FixedIncomeService } from './fixed-income.service.js';

describe('FixedIncomeService', () => {
  let service: FixedIncomeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FixedIncomeService],
    }).compile();

    service = module.get<FixedIncomeService>(FixedIncomeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
