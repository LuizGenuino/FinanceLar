import { Test, TestingModule } from '@nestjs/testing';
import { FixedIncomeController } from './fixed-income.controller.js';
import { FixedIncomeService } from './fixed-income.service.js';

describe('FixedIncomeController', () => {
  let controller: FixedIncomeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FixedIncomeController],
      providers: [FixedIncomeService],
    }).compile();

    controller = module.get<FixedIncomeController>(FixedIncomeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
