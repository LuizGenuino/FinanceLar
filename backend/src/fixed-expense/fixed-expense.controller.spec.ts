import { Test, TestingModule } from '@nestjs/testing';
import { FixedExpenseController } from './fixed-expense.controller.js';
import { FixedExpenseService } from './fixed-expense.service.js';

describe('FixedExpenseController', () => {
  let controller: FixedExpenseController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FixedExpenseController],
      providers: [FixedExpenseService],
    }).compile();

    controller = module.get<FixedExpenseController>(FixedExpenseController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
