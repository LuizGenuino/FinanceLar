import { Injectable } from '@nestjs/common';
import { CreateFixedExpenseDto } from './dto/create-fixed-expense.dto.js';
import { UpdateFixedExpenseDto } from './dto/update-fixed-expense.dto.js';

@Injectable()
export class FixedExpenseService {
  create(createFixedExpenseDto: CreateFixedExpenseDto) {
    return 'This action adds a new fixedExpense';
  }

  findAll() {
    return `This action returns all fixedExpense`;
  }

  findOne(id: number) {
    return `This action returns a #${id} fixedExpense`;
  }

  update(id: number, updateFixedExpenseDto: UpdateFixedExpenseDto) {
    return `This action updates a #${id} fixedExpense`;
  }

  remove(id: number) {
    return `This action removes a #${id} fixedExpense`;
  }
}
