import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';
import { accessibleBy } from '@casl/prisma';

@Injectable()
export class UsersService {

    constructor(private readonly prismaService: PrismaService,
        private readonly abilityService: CaslAbilityService
    ) { }

    async create(createUserDto: CreateUserDto) {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'User')) {
            throw new ForbiddenException('Anauthorized')
        }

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
        const ability = this.abilityService.ability

        if (!ability.can('read', 'User')) {
            throw new ForbiddenException('Anauthorized')
        }

        return this.prismaService.user.findMany({
            where: {
                AND: [accessibleBy(ability, 'read').ofType('User')]
            },
            omit: {
                password: true,
            },
        });
    }

    async findOne(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'User')) {
            throw new ForbiddenException('Anauthorized')
        }

        const user = await this.prismaService.user.findUnique({
            where: {
                id,
                AND: [accessibleBy(ability, 'read').ofType('User')]
            },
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
        const ability = this.abilityService.ability

        if (!ability.can('update', 'User')) {
            throw new ForbiddenException('Anauthorized')
        }

        await this.findOne(id)

        const data: UpdateUserDto = {
            email: updateUserDto.email && updateUserDto.email,
            name: updateUserDto.name && updateUserDto.name,
            password: updateUserDto.password && bcrypt.hashSync(updateUserDto.password, 10),
        }

        return this.prismaService.user.update({
            where: {
                id,
                AND: [accessibleBy(ability, 'update').ofType('User')]
            },
            data: data,
            omit: {
                password: true,
            },
        });
    }

    async remove(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('delete', 'User')) {
            throw new ForbiddenException('Anauthorized')
        }

        await this.findOne(id)

        await this.prismaService.user.delete({
            where: {
                id,
                AND: [accessibleBy(ability, 'delete').ofType('User')]
            },
        });

        return
    }
}
