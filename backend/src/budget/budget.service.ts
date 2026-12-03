import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBudgetDto } from './dto/create-budget.dto.js';
import { UpdateBudgetDto } from './dto/update-budget.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';
import { accessibleBy } from '@casl/prisma';

@Injectable()
export class BudgetService {

    constructor(private readonly prismaService: PrismaService, private readonly abilityService: CaslAbilityService) { }


    create(createBudgetDto: CreateBudgetDto & { familyId: number | undefined | null }) {

        const ability = this.abilityService.ability

        if (!ability.can('create', 'Budget') || !createBudgetDto.familyId) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        return this.prismaService.budget.create({
            data: {
                fixedLimit: createBudgetDto.fixedLimit,
                monthlyIncome: createBudgetDto.monthlyIncome,
                variableLimit: createBudgetDto.variableLimit,
                familyId: createBudgetDto.familyId
            }
        })
    }

    findAll() {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'Budget')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        return this.prismaService.budget.findMany({
            where: {
                AND: accessibleBy(ability, 'read').ofType('Budget')
            }
        })
    }

    async findOne(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'Budget')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        const value = await this.prismaService.budget.findUnique({
            where: {
                id,
                AND: accessibleBy(ability, 'read').ofType('Budget')
            }
        })

        if (!value) {
            throw new NotFoundException('Budget Not Found')
        }

        return value
    }

    async update(id: number, updateBudgetDto: UpdateBudgetDto) {
        const ability = this.abilityService.ability

        if (!ability.can('update', 'Budget')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        await this.findOne(id)


        return this.prismaService.budget.update({
            where: {
                id,
                AND: accessibleBy(ability, 'update').ofType('Budget')
            },
            data: updateBudgetDto
        })
    }

    async remove(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('delete', 'Budget')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        await this.findOne(id)

        await this.prismaService.budget.delete({
            where: {
                id,
                AND: accessibleBy(ability, 'delete').ofType('Budget')
            }
        })

        return
    }
}
