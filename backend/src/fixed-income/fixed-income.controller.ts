import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { FixedIncomeService } from './fixed-income.service.js';
import { CreateFixedIncomeDto } from './dto/create-fixed-income.dto.js';
import { UpdateFixedIncomeDto } from './dto/update-fixed-income.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';

@UseGuards(AuthGuard)
@Controller('fixed-income')
export class FixedIncomeController {
  constructor(private readonly fixedIncomeService: FixedIncomeService) {}

  @Post()
  create(@Body() createFixedIncomeDto: CreateFixedIncomeDto) {
    return this.fixedIncomeService.create(createFixedIncomeDto);
  }

  @Get()
  findAll() {
    return this.fixedIncomeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.fixedIncomeService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateFixedIncomeDto: UpdateFixedIncomeDto) {
    return this.fixedIncomeService.update(+id, updateFixedIncomeDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.fixedIncomeService.remove(+id);
  }
}
