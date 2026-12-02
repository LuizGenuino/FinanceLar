import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class UsersService {

    constructor(private readonly prismaService: PrismaService) { }

    async create(createUserDto: CreateUserDto) {
        try {
            return await this.prismaService.user.create({
                data: {
                    email: createUserDto.email,
                    password: bcrypt.hashSync(createUserDto.password, 10),
                    name: createUserDto.name
                },
                omit: {
                    password: true,
                },
            });

        } catch (error: any) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new ConflictException('Email already exists', { cause: error });
            }

            throw error;
        }
    }

    findAll() {
        return this.prismaService.user.findMany({
            omit: {
                password: true,
            },
        });
    }

    async findOne(id: number) {

        const user = await this.prismaService.user.findUnique({
            where: { id },
            omit: {
                password: true,
            },
        });

        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }

        return user;
    }

    async update(id: number, updateUserDto: UpdateUserDto) {
        await this.findOne(id); // Check if user exists, will throw NotFoundException if not
        return this.prismaService.user.update({
            where: { id },
            data: updateUserDto,
        });
    }

    async remove(id: number) {
        await this.findOne(id); // Check if user exists, will throw NotFoundException if not
        return this.prismaService.user.delete({
            where: { id },
        });
    }
}
