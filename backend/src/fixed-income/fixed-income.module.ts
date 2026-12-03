import { Module } from '@nestjs/common';
import { FixedIncomeService } from './fixed-income.service.js';
import { FixedIncomeController } from './fixed-income.controller.js';

@Module({
  controllers: [FixedIncomeController],
  providers: [FixedIncomeService],
})
export class FixedIncomeModule {}
