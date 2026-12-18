import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InviteByCodeDto, InviteByEmailDto } from './dto/create-invite.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';
import { User } from '../generated/prisma/client.js';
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
                        throw new ForbiddenException(
                            'Anauthorized'
                        )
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
                            id
                        },
                        data: {
                            active: false,
                            status: 'ACCEPTED'
                        }
                    })

                    return {
                        message: 'Invitation successfully accepted.'
                    }

                }
            )
        } catch (error) {
            throw error
        }
    }

    findAll() {
        const ability = this.abilityService.ability

        if (!ability.can('create', 'Invite')) {
            throw new ForbiddenException(
                'Anauthorized'
            )
        }

        return this.prismaService.invite.findMany({
            where: {
                active: true,
                status: 'PENDING',
                AND: [accessibleBy(ability, 'read').ofType('Invite')],
            },
        })
    }

    //   findOne(id: number) {
    //     return `This action returns a #${id} invite`;
    //   }

    //   update(id: number, updateInviteDto: UpdateInviteDto) {
    //     return `This action updates a #${id} invite`;
    //   }

    //   remove(id: number) {
    //     return `This action removes a #${id} invite`;
    //   }
}
