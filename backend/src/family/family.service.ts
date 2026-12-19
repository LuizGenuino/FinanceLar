import { ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateFamilyDto, FilterFamilyDto } from './dto/create-family.dto.js';
import { UpdateFamilyDto } from './dto/update-family.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { accessibleBy } from '@casl/prisma';

@Injectable()
export class FamilyService {

    constructor(private readonly prismaService: PrismaService, private readonly abilityService: CaslAbilityService) { }

    async create(
        createFamilyDto: CreateFamilyDto & { creatorId: number }
    ) {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'Family')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        try {
            return await this.prismaService.$transaction(
                async (tx) => {
                    const user = await tx.user.findUnique({
                        where: {
                            id: createFamilyDto.creatorId,
                        },
                    })

                    if (!user) {
                        throw new NotFoundException(
                            'User not found.'
                        )
                    }

                    if (user.familyId) {
                        throw new ConflictException(
                            'The user already belongs to a family.'
                        )
                    }

                    const existingFamily =
                        await tx.family.findUnique({
                            where: {
                                inviteCode:
                                    createFamilyDto.inviteCode,
                            },
                        })

                    if (existingFamily) {
                        throw new ConflictException(
                            'The invitation code already exists.'
                        )
                    }

                    const family = await tx.family.create({
                        data: {
                            name: createFamilyDto.name,
                            inviteCode:
                                createFamilyDto.inviteCode,
                        },
                    })

                    await tx.user.update({
                        where: {
                            id: user.id,
                        },
                        data: {
                            familyId: family.id,
                            role: 'ADMIN',
                        },
                    })

                    return {
                        message: 'Group created successfully!',
                        family,
                    }
                },
                {
                    isolationLevel:
                        Prisma.TransactionIsolationLevel.Serializable,
                }
            )
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError
            ) {
                if (error.code === 'P2002') {
                    throw new ConflictException(
                        'The invitation code already exists.'
                    )
                }

                if (error.code === 'P2034') {
                    throw new ConflictException(
                        'The operation conflicted with another transaction. Please try again.'
                    )
                }
            }

            throw error
        }
    }

    findAll(query?: FilterFamilyDto) {
        const ability = this.abilityService.ability


        if (!ability.can('read', 'Family')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        const now = new Date();
        const startDate =
            query?.start ?? new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

        const endDate =
            query?.end ?? new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

        console.log('\n\n\n', startDate, '\n', endDate)

        return this.prismaService.family.findMany({
            where: {
                AND: accessibleBy(ability, 'read').ofType('Family')
            },
            include: {
                users: {
                    omit: {
                        password: true,
                        active: false,
                        email: false
                    }
                },
                budget: true,
                fixedExpenses: true,
                fixedIncomes: true,
                transactions: {
                    where: {
                        created_at: {
                            gte: startDate,
                            lte: endDate
                        }
                    }
                },
            }
        })
    }

    async findOne(id: number, query?: FilterFamilyDto) {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'Family')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        const now = new Date();
        const startDate =
            query?.start ?? new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

        const endDate =
            query?.end ?? new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

        console.log('\n\n\n', startDate, '\n', endDate)

        const group = await this.prismaService.family.findUnique({
            where: {
                id: id,
                AND: [
                    accessibleBy(ability, 'read').ofType('Family')
                ]
            },
            include: {
                users: {
                    omit: {
                        password: true,
                        active: false,
                        email: false
                    }
                },
                budget: true,
                fixedExpenses: true,
                fixedIncomes: true,
                transactions: {
                    where: {
                        created_at: {
                            gte: startDate,
                            lte: endDate
                        }
                    }
                },
            }
        })

        if (!group) {
            throw new NotFoundException(`group with ID ${id} not found.`)
        }

        return group
    }

    async update(id: number, updateFamilyDto: UpdateFamilyDto) {
        const ability = this.abilityService.ability

        if (!ability.can('update', 'Family')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        await this.findOne(id)

        return this.prismaService.family.update({
            where: {
                id: id,
                AND: [accessibleBy(ability, 'update').ofType('Family')]
            },
            data: updateFamilyDto
        })
    }

    async remove(id: number) {
        const ability = this.abilityService.ability

        if (!ability.can('delete', 'Family')) {
            throw new ForbiddenException('Unauthorized')
        }

        await this.findOne(id)

        return this.prismaService.$transaction(async (tx) => {
            // Desvincula todos os usuários dessa família
            await tx.user.updateMany({
                where: {
                    familyId: id,
                },
                data: {
                    role: 'USER',
                    familyId: null,
                },
            })

            // Exclui a família, respeitando a autorização
            await tx.family.delete({
                where: {
                    id,
                    AND: [accessibleBy(ability, 'delete').ofType('Family')],
                },
            })

            return
        })
    }
}
