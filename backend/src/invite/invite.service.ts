import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InviteByCodeDto, InviteByEmailDto } from './dto/create-invite.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';
import { User } from '../generated/prisma/client.js';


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

                    const response = await tx.invite.create({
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
                        data: response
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

                    if (!inviteByEmail.inviter.familyId || inviteByEmail.inviter.role !== 'ADMIN') {
                        throw new ForbiddenException(
                            'Anauthorized'
                        )
                    }

                    const response = await tx.invite.create({
                        data: {
                            familyId: inviteByEmail.inviter.familyId,
                            guest: user.id,
                            inviter: inviteByEmail.inviter.id,
                        }
                    })

                    return {
                        message: 'Invitation sent successfully..',
                        data: response
                    }

                }
            )
        } catch (error) {
            throw error
        }
    }

    //   findAll() {
    //     return `This action returns all invite`;
    //   }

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
