import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpCode } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { FindOneParams, UpdateUserDto } from './dto/update-user.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';

@UseGuards(AuthGuard)
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post()
    create(@Body() createUserDto: CreateUserDto) {
        return this.usersService.create({
            email: createUserDto.email,
            name: createUserDto.name,
            password: createUserDto.password
        });
    }

    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    @Get(':id')
    findOne(@Param() { id }: FindOneParams) {
        return this.usersService.findOne(+id);
    }

    @Patch(':id')
    @HttpCode(200)
    update(@Param() { id }: FindOneParams, @Body() updateUserDto: UpdateUserDto) {
        return this.usersService.update(+id, updateUserDto);
    }

    @Delete(':id')
    remove(@Param() { id }: FindOneParams) {
        return this.usersService.remove(+id);
    }
}
