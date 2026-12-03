import { Module } from '@nestjs/common';
import { FixedExpenseService } from './fixed-expense.service.js';
import { FixedExpenseController } from './fixed-expense.controller.js';

@Module({
  controllers: [FixedExpenseController],
  providers: [FixedExpenseService],
})
export class FixedExpenseModule {}
