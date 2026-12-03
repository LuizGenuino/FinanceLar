import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateFixedIncomeDto } from './dto/create-fixed-income.dto.js';
import { UpdateFixedIncomeDto } from './dto/update-fixed-income.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';
import { accessibleBy } from '@casl/prisma';

@Injectable()
export class FixedIncomeService {

    constructor(private readonly prismaService: PrismaService, private readonly abilityService: CaslAbilityService) { }

    create(createFixedIncomeDto: CreateFixedIncomeDto & { createdBy: number, familyId: number | undefined | null }) {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'fixedIncome') || !createFixedIncomeDto.familyId) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        return this.prismaService.fixedIncome.create({
            data: {
                amount: createFixedIncomeDto.amount,
                description: createFixedIncomeDto.description,
                createdBy: createFixedIncomeDto.createdBy,
                familyId: createFixedIncomeDto.familyId
            }
        })
    }

    findAll() {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'fixedIncome')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        return this.prismaService.fixedIncome.findMany({
            where: {
                AND: accessibleBy(ability, 'read').ofType('fixedIncome')
            }
        })
    }

    async findOne(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'fixedIncome')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        const value = await this.prismaService.fixedIncome.findUnique({
            where: {
                id,
                AND: accessibleBy(ability, 'read').ofType('fixedIncome')
            }
        })

        if (!value) {
            throw new NotFoundException('Fixed Income Not Found')
        }

        return value
    }

    async update(id: number, updateFixedIncomeDto: UpdateFixedIncomeDto) {
        const ability = this.abilityService.ability

        if (!ability.can('update', 'fixedIncome')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        await this.findOne(id)


        return this.prismaService.fixedIncome.update({
            where: {
                id,
                AND: accessibleBy(ability, 'update').ofType('fixedIncome')
            },
            data: updateFixedIncomeDto
        })
    }

    async remove(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('delete', 'fixedIncome')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }
        await this.findOne(id)

        await this.prismaService.fixedIncome.delete({
            where: {
                id,
                AND: accessibleBy(ability, 'delete').ofType('fixedIncome')
            }
        })

        return
    }
}
