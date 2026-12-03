import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto.js';
import { UpdateTransactionDto } from './dto/update-transaction.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';
import { accessibleBy } from '@casl/prisma';

@Injectable()
export class TransactionService {

    constructor(private readonly prismaService: PrismaService, private readonly abilityService: CaslAbilityService) { }


    create(createTransactionDto: CreateTransactionDto & { createdBy: number, familyId: number | undefined | null }) {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'Transaction') || !createTransactionDto.familyId) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        return this.prismaService.transaction.create({
            data: {
                amount: createTransactionDto.amount,
                description: createTransactionDto.description,
                userId: createTransactionDto.createdBy,
                familyId: createTransactionDto.familyId,
                type: createTransactionDto.type
            }
        })
    }

    findAll() {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'Transaction')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        return this.prismaService.transaction.findMany({
            where: {
                AND: accessibleBy(ability, 'read').ofType('Transaction')
            }
        })
    }

    async findOne(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'Transaction')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        const value = await this.prismaService.transaction.findUnique({
            where: {
                id,
                AND: accessibleBy(ability, 'read').ofType('Transaction')
            }
        })

        if (!value) {
            throw new NotFoundException('Transaction Not Found')
        }

        return value
    }

    async update(id: number, updateTransactionDto: UpdateTransactionDto) {
        const ability = this.abilityService.ability

        if (!ability.can('update', 'Transaction')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        await this.findOne(id)


        return this.prismaService.transaction.update({
            where: {
                id,
                AND: accessibleBy(ability, 'update').ofType('Transaction')
            },
            data: updateTransactionDto
        })
    }

    async remove(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('delete', 'Transaction')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }
        await this.findOne(id)

        await this.prismaService.transaction.delete({
            where: {
                id,
                AND: accessibleBy(ability, 'delete').ofType('Transaction')
            }
        })

        return
    }
}
