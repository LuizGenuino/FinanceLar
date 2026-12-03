import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpCode, Req } from '@nestjs/common';
import { BudgetService } from './budget.service.js';
import { CreateBudgetDto } from './dto/create-budget.dto.js';
import { UpdateBudgetDto } from './dto/update-budget.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { Request } from 'express';

@UseGuards(AuthGuard)
@Controller('budget')
export class BudgetController {
    constructor(private readonly budgetService: BudgetService) { }

    @Post()
    create(@Body() createBudgetDto: CreateBudgetDto,  @Req() req: Request) {
        return this.budgetService.create({...createBudgetDto, familyId: req.user?.familyId});
    }

    @Get()
    findAll() {
        return this.budgetService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.budgetService.findOne(+id);
    }

    @Patch(':id')
    @HttpCode(200)
    update(@Param('id') id: string, @Body() updateBudgetDto: UpdateBudgetDto) {
        return this.budgetService.update(+id, updateBudgetDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.budgetService.remove(+id);
    }
}
