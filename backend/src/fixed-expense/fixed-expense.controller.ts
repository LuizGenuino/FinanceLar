import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { FixedExpenseService } from './fixed-expense.service.js';
import { CreateFixedExpenseDto } from './dto/create-fixed-expense.dto.js';
import { UpdateFixedExpenseDto } from './dto/update-fixed-expense.dto.js';

@Controller('fixed-expense')
export class FixedExpenseController {
  constructor(private readonly fixedExpenseService: FixedExpenseService) {}

  @Post()
  create(@Body() createFixedExpenseDto: CreateFixedExpenseDto) {
    return this.fixedExpenseService.create(createFixedExpenseDto);
  }

  @Get()
  findAll() {
    return this.fixedExpenseService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.fixedExpenseService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateFixedExpenseDto: UpdateFixedExpenseDto) {
    return this.fixedExpenseService.update(+id, updateFixedExpenseDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.fixedExpenseService.remove(+id);
  }
}
