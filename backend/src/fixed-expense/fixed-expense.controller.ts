import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { FixedExpenseService } from './fixed-expense.service.js';
import { CreateFixedExpenseDto } from './dto/create-fixed-expense.dto.js';
import { UpdateFixedExpenseDto } from './dto/update-fixed-expense.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { Request } from 'express';

@UseGuards(AuthGuard)
@Controller('fixed-expense')
export class FixedExpenseController {
    constructor(private readonly fixedExpenseService: FixedExpenseService) { }

    @Post()
    create(@Body() createFixedExpenseDto: CreateFixedExpenseDto, @Req() req: Request) {
        return this.fixedExpenseService.create({
            ...createFixedExpenseDto,
            createdBy: req.user!.id,
            familyId: req.user?.familyId
        });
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
