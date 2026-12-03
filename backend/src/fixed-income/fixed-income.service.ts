import { Injectable } from '@nestjs/common';
import { CreateFixedIncomeDto } from './dto/create-fixed-income.dto.js';
import { UpdateFixedIncomeDto } from './dto/update-fixed-income.dto.js';

@Injectable()
export class FixedIncomeService {
  create(createFixedIncomeDto: CreateFixedIncomeDto) {
    return 'This action adds a new fixedIncome';
  }

  findAll() {
    return `This action returns all fixedIncome`;
  }

  findOne(id: number) {
    return `This action returns a #${id} fixedIncome`;
  }

  update(id: number, updateFixedIncomeDto: UpdateFixedIncomeDto) {
    return `This action updates a #${id} fixedIncome`;
  }

  remove(id: number) {
    return `This action removes a #${id} fixedIncome`;
  }
}
