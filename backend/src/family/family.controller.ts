import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, HttpCode, Query } from '@nestjs/common';
import { FamilyService } from './family.service.js';
import { CreateFamilyDto, FilterFamilyDto } from './dto/create-family.dto.js';
import { UpdateFamilyDto } from './dto/update-family.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { Request } from 'express';

@UseGuards(AuthGuard)
@Controller('family')
export class FamilyController {
    constructor(private readonly familyService: FamilyService) { }

    @Post()
    create(@Body() createFamilyDto: CreateFamilyDto, @Req() req: Request) {
        return this.familyService.create({ ...createFamilyDto, creatorId: +req.user!.id });
    }

    @Get()
    findAll() {
        return this.familyService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string, @Query() query?: FilterFamilyDto) {
        return this.familyService.findOne(+id, query);
    }

    @Patch(':id')
    @HttpCode(200)
    update(@Param('id') id: string, @Body() updateFamilyDto: UpdateFamilyDto) {
        return this.familyService.update(+id, updateFamilyDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.familyService.remove(+id);
    }
}
