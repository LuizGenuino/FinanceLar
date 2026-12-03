import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateFixedExpenseDto } from './dto/create-fixed-expense.dto.js';
import { UpdateFixedExpenseDto } from './dto/update-fixed-expense.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';
import { accessibleBy } from '@casl/prisma';

@Injectable()
export class FixedExpenseService {

    constructor(private readonly prismaService: PrismaService, private readonly abilityService: CaslAbilityService) { }


    create(createFixedExpenseDto: CreateFixedExpenseDto & { createdBy: number, familyId: number | undefined | null }) {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'fixedExpense') || !createFixedExpenseDto.familyId) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        return this.prismaService.fixedExpense.create({
            data: {
                amount: createFixedExpenseDto.amount,
                description: createFixedExpenseDto.description,
                createdBy: createFixedExpenseDto.createdBy,
                familyId: createFixedExpenseDto.familyId
            }
        })
    }

    findAll() {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'fixedExpense')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        return this.prismaService.fixedExpense.findMany({
            where: {
                AND: accessibleBy(ability, 'read').ofType('fixedExpense')
            }
        })
    }

    async findOne(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'fixedExpense')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        const value = await this.prismaService.fixedExpense.findUnique({
            where: {
                id,
                AND: accessibleBy(ability, 'read').ofType('fixedExpense')
            }
        })

        if (!value) {
            throw new NotFoundException('Fixed Expense Not Found')
        }

        return value
    }

    async update(id: number, updateFixedExpenseDto: UpdateFixedExpenseDto) {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'fixedExpense')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        await this.findOne(id)


        return this.prismaService.fixedExpense.update({
            where: {
                id,
                AND: accessibleBy(ability, 'update').ofType('fixedExpense')
            },
            data: updateFixedExpenseDto
        })
    }

    async remove(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'fixedExpense')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }
        await this.findOne(id)

        await this.prismaService.fixedExpense.delete({
            where: {
                id,
                AND: accessibleBy(ability, 'delete').ofType('fixedExpense')
            }
        })

        return
    }
}
