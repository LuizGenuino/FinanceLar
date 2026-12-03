import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { FixedIncomeService } from './fixed-income.service.js';
import { CreateFixedIncomeDto } from './dto/create-fixed-income.dto.js';
import { UpdateFixedIncomeDto } from './dto/update-fixed-income.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { Request } from 'express';

@UseGuards(AuthGuard)
@Controller('fixed-income')
export class FixedIncomeController {
    constructor(private readonly fixedIncomeService: FixedIncomeService) { }

    @Post()
    create(@Body() createFixedIncomeDto: CreateFixedIncomeDto, @Req() req: Request) {
        return this.fixedIncomeService.create({
            ...createFixedIncomeDto,
            createdBy: req.user!.id,
            familyId: req.user?.familyId
        });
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
