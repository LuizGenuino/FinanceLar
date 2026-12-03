
import { Test, TestingModule } from '@nestjs/testing'
import {
    ConflictException,
    ForbiddenException,
    NotFoundException,
} from '@nestjs/common'

import { vi, describe, it, expect, beforeEach } from 'vitest'

import { FamilyService } from './family.service.js'
import { PrismaService } from '../prisma/prisma.service.js'
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js'

import { Prisma } from '../generated/prisma/client.js'
import { createPrismaAbility } from '@casl/prisma'

// --------------------------------------------------
// MOCKS
// --------------------------------------------------

const prismaMock = {
    family: {
        create: vi.fn(),
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
    },
    user: {
        findUnique: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
    },
    $transaction: vi.fn(),
}

// CASL real com permissões controladas
const createAbility = (allowed = true) =>
    createPrismaAbility(
        allowed
            ? [{ action: 'manage', subject: 'all' }]
            : []
    )

const abilityServiceMock = {
    ability: createAbility(),
}

// --------------------------------------------------
// TEST DATA
// --------------------------------------------------

const mockUser = {
    id: 1,
    name: 'Test User',
    familyId: null,
    role: 'USER',
}

const mockFamily = {
    id: 10,
    name: 'Family Test',
    inviteCode: 'ABC123',
}

const createFamilyDto = {
    name: 'Family Test',
    inviteCode: 'ABC123',
    creatorId: 1,
}

const updateFamilyDto = {
    name: 'Updated Family',
}

// --------------------------------------------------
// TEST SUITE
// --------------------------------------------------

describe('FamilyService', () => {
    let service: FamilyService

    beforeEach(async () => {
        vi.clearAllMocks()

        abilityServiceMock.ability = createAbility()

        const module: TestingModule =
            await Test.createTestingModule({
                providers: [
                    FamilyService,
                    {
                        provide: PrismaService,
                        useValue: prismaMock,
                    },
                    {
                        provide: CaslAbilityService,
                        useValue: abilityServiceMock,
                    },
                ],
            }).compile()

        service = module.get<FamilyService>(FamilyService)

        // Simula uma transação executando seu callback
        prismaMock.$transaction.mockImplementation(
            async (callback: (tx: typeof prismaMock) => Promise<unknown>) => {
                return callback(prismaMock)
            }
        )
    })

    // --------------------------------------------------
    // CREATE
    // --------------------------------------------------

    describe('create', () => {
        it('should create a family and assign the creator as ADMIN', async () => {
            prismaMock.user.findUnique.mockResolvedValue(mockUser)
            prismaMock.family.findUnique.mockResolvedValue(null)
            prismaMock.family.create.mockResolvedValue(mockFamily)
            prismaMock.user.update.mockResolvedValue({
                ...mockUser,
                familyId: mockFamily.id,
                role: 'ADMIN',
            })

            const result = await service.create(createFamilyDto)

            expect(result).toEqual({
                message: 'Group created successfully!',
                family: mockFamily,
            })

            expect(prismaMock.family.create).toHaveBeenCalledWith({
                data: {
                    name: createFamilyDto.name,
                    inviteCode: createFamilyDto.inviteCode,
                },
            })

            expect(prismaMock.user.update).toHaveBeenCalledWith({
                where: { id: mockUser.id },
                data: {
                    familyId: mockFamily.id,
                    role: 'ADMIN',
                },
            })

            expect(prismaMock.$transaction).toHaveBeenCalled()
        })

        it('should throw ForbiddenException when user cannot create a family', async () => {
            abilityServiceMock.ability = createAbility(false)

            await expect(
                service.create(createFamilyDto)
            ).rejects.toThrow(ForbiddenException)

            expect(prismaMock.$transaction).not.toHaveBeenCalled()
        })

        it('should throw NotFoundException when creator does not exist', async () => {
            prismaMock.user.findUnique.mockResolvedValue(null)

            await expect(
                service.create(createFamilyDto)
            ).rejects.toThrow(NotFoundException)

            expect(prismaMock.family.create).not.toHaveBeenCalled()
        })

        it('should throw ConflictException when user already belongs to a family', async () => {
            prismaMock.user.findUnique.mockResolvedValue({
                ...mockUser,
                familyId: 5,
            })

            await expect(
                service.create(createFamilyDto)
            ).rejects.toThrow(ConflictException)

            expect(prismaMock.family.create).not.toHaveBeenCalled()
        })

        it('should throw ConflictException when invite code already exists', async () => {
            prismaMock.user.findUnique.mockResolvedValue(mockUser)
            prismaMock.family.findUnique.mockResolvedValue(mockFamily)

            await expect(
                service.create(createFamilyDto)
            ).rejects.toThrow(ConflictException)

            expect(prismaMock.family.create).not.toHaveBeenCalled()
        })

        it('should throw ConflictException when Prisma returns P2002', async () => {
            const prismaError =
                new Prisma.PrismaClientKnownRequestError(
                    'Unique constraint failed',
                    {
                        code: 'P2002',
                        clientVersion: 'test',
                        meta: { target: ['inviteCode'] },
                    }
                )

            prismaMock.$transaction.mockRejectedValue(prismaError)

            await expect(
                service.create(createFamilyDto)
            ).rejects.toThrow(ConflictException)
        })

        it('should throw ConflictException when Prisma returns P2034', async () => {
            const prismaError =
                new Prisma.PrismaClientKnownRequestError(
                    'Transaction conflict',
                    {
                        code: 'P2034',
                        clientVersion: 'test',
                    }
                )

            prismaMock.$transaction.mockRejectedValue(prismaError)

            await expect(
                service.create(createFamilyDto)
            ).rejects.toThrow(ConflictException)
        })

        it('should propagate unexpected errors', async () => {
            const error = new Error('Unexpected database error')

            prismaMock.$transaction.mockRejectedValue(error)

            await expect(
                service.create(createFamilyDto)
            ).rejects.toThrow(error)
        })
    })

    // --------------------------------------------------
    // FIND ALL
    // --------------------------------------------------

    describe('findAll', () => {
        it('should return all accessible families', async () => {
            prismaMock.family.findMany.mockResolvedValue([
                mockFamily,
            ])

            const result = await service.findAll()

            expect(result).toEqual([mockFamily])
            expect(prismaMock.family.findMany).toHaveBeenCalled()
        })

        it('should return an empty array when no families exist', async () => {
            prismaMock.family.findMany.mockResolvedValue([])

            const result = await service.findAll()

            expect(result).toEqual([])
        })

        it('should throw ForbiddenException when user cannot read families', async () => {
            abilityServiceMock.ability = createAbility(false)

            expect(() => service.findAll()).toThrow(
                ForbiddenException
            )

            expect(prismaMock.family.findMany).not.toHaveBeenCalled()
        })
    })

    // --------------------------------------------------
    // FIND ONE
    // --------------------------------------------------

    describe('findOne', () => {
        it('should return a family by ID', async () => {
            prismaMock.family.findUnique.mockResolvedValue(mockFamily)

            const result = await service.findOne(10)

            expect(result).toEqual(mockFamily)

            expect(prismaMock.family.findUnique).toHaveBeenCalled()
        })

        it('should throw NotFoundException when family does not exist', async () => {
            prismaMock.family.findUnique.mockResolvedValue(null)

            await expect(
                service.findOne(10)
            ).rejects.toThrow(NotFoundException)
        })

        it('should throw ForbiddenException when user cannot read families', async () => {
            abilityServiceMock.ability = createAbility(false)

            await expect(
                service.findOne(10)
            ).rejects.toThrow(ForbiddenException)

            expect(prismaMock.family.findUnique).not.toHaveBeenCalled()
        })
    })

    // --------------------------------------------------
    // UPDATE
    // --------------------------------------------------

    describe('update', () => {
        it('should update a family', async () => {
            const updatedFamily = {
                ...mockFamily,
                ...updateFamilyDto,
            }
            prismaMock.family.findUnique.mockResolvedValue(mockFamily)

            prismaMock.family.update.mockResolvedValue(updatedFamily)

            const result = await service.update(10, updateFamilyDto)

            expect(result).toEqual(updatedFamily)

            expect(prismaMock.family.update).toHaveBeenCalled()
        })

        it('should throw ForbiddenException when user cannot update families', async () => {
            abilityServiceMock.ability = createAbility(false)

            await expect(
                service.update(10, updateFamilyDto)
            ).rejects.toThrow(ForbiddenException)

            expect(prismaMock.family.update).not.toHaveBeenCalled()
        })
    })

    // --------------------------------------------------
    // REMOVE
    // --------------------------------------------------

    describe('remove', () => {
        it('should unlink users and delete a family', async () => {
            prismaMock.family.findUnique.mockResolvedValue(mockFamily)
            prismaMock.$transaction.mockImplementation(async (callback) => {
                return callback(prismaMock)
            })

            const result = await service.remove(10)

            expect(result).toBeUndefined()
            expect(prismaMock.$transaction).toHaveBeenCalledTimes(1)
            expect(prismaMock.user.updateMany).toHaveBeenCalledWith({
                where: {
                    familyId: 10,
                },
                data: {
                    role: 'USER',
                    familyId: null,
                },
            })
            expect(prismaMock.family.delete).toHaveBeenCalledWith({
                where: {
                    id: 10,
                    AND: [expect.any(Object)],
                },
            })
        })

        it('should throw ForbiddenException when user cannot delete families', async () => {
            abilityServiceMock.ability = createAbility(false)

            await expect(service.remove(10)).rejects.toThrow(ForbiddenException)

            expect(prismaMock.$transaction).not.toHaveBeenCalled()
            expect(prismaMock.user.updateMany).not.toHaveBeenCalled()
            expect(prismaMock.family.delete).not.toHaveBeenCalled()
        })

        it('should throw ForbiddenException when user cannot delete families', async () => {
            abilityServiceMock.ability = createAbility(false)

            await expect(
                service.remove(10)
            ).rejects.toThrow(ForbiddenException)

            expect(prismaMock.family.delete).not.toHaveBeenCalled()
        })
    })
})
