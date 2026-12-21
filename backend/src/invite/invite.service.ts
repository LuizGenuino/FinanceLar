import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { FilterInviteDto, InviteByCodeDto, InviteByEmailDto } from './dto/create-invite.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';
import { StatusInviteType, User } from '../generated/prisma/client.js';
import { accessibleBy } from '@casl/prisma';


@Injectable()
export class InviteService {

    constructor(private readonly prismaService: PrismaService, private readonly abilityService: CaslAbilityService) { }

    async inviteByCode(inviteByCode: InviteByCodeDto & { guest: User }) {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'Invite')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        if (inviteByCode.guest.familyId) {
            throw new ConflictException('User has a family')
        }

        try {
            return await this.prismaService.$transaction(
                async (tx) => {
                    const family = await tx.family.findUnique({
                        where: {
                            inviteCode: inviteByCode.inviteCode
                        }
                    })

                    if (!family) {
                        throw new NotFoundException('Family not found')
                    }

                    await tx.invite.create({
                        data: {
                            guest: inviteByCode.guest.id,
                            familyId: family.id,
                        }
                    })

                    if (inviteByCode.guest.role !== 'INVITED') {
                        await tx.user.update({
                            data: {
                                role: 'INVITED'
                            },
                            where: {
                                id: inviteByCode.guest.id
                            }
                        })
                    }

                    return {
                        message: 'Request sent successfully.',
                    }
                }
            )
        } catch (error) {
            throw error
        }
    }

    async inviteByEmail(inviteByEmail: InviteByEmailDto & { inviter: User }) {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'Invite')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        if (!inviteByEmail.inviter.familyId || inviteByEmail.inviter.role !== 'ADMIN') {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        try {
            return await this.prismaService.$transaction(
                async (tx) => {
                    const user = await tx.user.findUnique({
                        where: {
                            email: inviteByEmail.email
                        }
                    })

                    if (!user) {
                        throw new NotFoundException('User not found')
                    }

                    if (user.familyId) {
                        throw new ConflictException('User has a family')
                    }

                    await tx.invite.create({
                        data: {
                            familyId: inviteByEmail.inviter.familyId!,
                            guest: user.id,
                            inviter: inviteByEmail.inviter.id,
                        }
                    })


                    await tx.user.update({
                        data: {
                            role: 'INVITED'
                        },
                        where: {
                            id: user.id
                        }
                    })


                    return {
                        message: 'Invitation sent successfully.'
                    }

                }
            )
        } catch (error) {
            throw error
        }
    }

    async accept(id: number, user: User) {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'Invite')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        try {
            return this.prismaService.$transaction(
                async (tx) => {
                    const invite = await tx.invite.findUnique({
                        where: {
                            id,
                            AND: [accessibleBy(ability, 'read').ofType('Invite')],
                        }
                    })

                    if (!invite || invite.status !== 'PENDING') {
                        throw new NotFoundException('Invite not found')
                    }

                    // user aceitando convite
                    if (invite.inviter && user.id === invite.guest) {
                        if (user.familyId)
                            throw new ConflictException('User has a family')
                    }
                    // admin aceitando solicitação
                    else if (!user.familyId || user.role !== 'ADMIN' || user.familyId !== invite.familyId) {
                        throw new NotFoundException('Invite not found')
                    }

                    await tx.user.update({
                        where: {
                            id: invite.guest
                        },
                        data: {
                            familyId: invite.familyId,
                            role: 'MEMBER'
                        }
                    })

                    await tx.invite.update({
                        where: {
                            id,
                            AND: [accessibleBy(ability, 'read').ofType('Invite')],
                        },
                        data: {
                            active: false,
                            status: 'ACCEPTED'
                        }
                    })

                    await tx.invite.updateMany({
                        where: {
                            guest: invite.guest,
                            status: 'PENDING',
                            NOT: {
                                id
                            }
                        },
                        data: {
                            active: false,
                            status: 'REFUSED'
                        }
                    })

                    return {
                        message: 'Invitation successfully accepted.',
                        familyId: invite.familyId
                    }

                }
            )
        } catch (error) {
            throw error
        }
    }

    findAll(query?: StatusInviteType[]) {

        const ability = this.abilityService.ability

        if (!ability.can('read', 'Invite')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        console.log("\n\n\n", query)

        return this.prismaService.invite.findMany({
            where: {
                ...(query && {
                    status: {
                        in: query,
                    },
                }),
                AND: [accessibleBy(ability, 'read').ofType('Invite')],
            },
            orderBy: {
                created_at: 'desc'
            },
            omit: {
                guest: true,
                inviter: true,
                familyId: true
            },
            include: {
                guestUser: {
                    select: {
                        name: true,
                        email: true
                    }
                },
                inviterUser: {
                    select: {
                        name: true,
                        email: true
                    }
                },
                family: {
                    select: {
                        name: true,
                        inviteCode: true
                    }
                }
            }
        })
    }

    async reject(id: number, user: User) {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'Invite')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        try {
            const invite = await this.prismaService.invite.findUnique({
                where: {
                    id
                }
            })

            if (!invite || invite.status !== 'PENDING') {
                throw new NotFoundException('Invite not found')
            }

            //user recusando um convite 
            if (invite.inviter) {
                if (invite.guest !== user.id) {
                    throw new NotFoundException('Invite not found')
                }
                // admin recusando um solicitação
            } else if (invite.familyId !== user.familyId || user.role !== 'ADMIN') {
                throw new NotFoundException('Invite not found')
            }

            await this.prismaService.invite.update({
                where: {
                    id,
                    AND: [accessibleBy(ability, 'read').ofType('Invite')],
                },
                data: {
                    active: false,
                    status: 'REFUSED'
                }
            })

            return {
                message: 'Invitation successfully declined.'
            }
        } catch (error) {
            throw error
        }

    }

    async cancel(id: number, user: User) {
        const ability = this.abilityService.ability

        if (!ability.can('read', 'Invite')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        try {
            const invite = await this.prismaService.invite.findUnique({
                where: {
                    id
                }
            })

            if (!invite || invite.status !== 'PENDING') {
                throw new NotFoundException('Invite not found')
            }

            if (!(invite.guest === user.id || invite.inviter === user.id)) {
                throw new NotFoundException('Invite not found')
            }

            await this.prismaService.invite.update({
                where: {
                    id,
                    AND: [accessibleBy(ability, 'read').ofType('Invite')],
                },
                data: {
                    active: false,
                    status: 'CANCELLED'
                }
            })

            return {
                message: 'Invitation successfully cancelled.'
            }
        } catch (error) {
            throw error
        }

    }
}
