import { Test, TestingModule } from '@nestjs/testing';
import { FixedExpenseService } from './fixed-expense.service.js';

describe('FixedExpenseService', () => {
  let service: FixedExpenseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FixedExpenseService],
    }).compile();

    service = module.get<FixedExpenseService>(FixedExpenseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
