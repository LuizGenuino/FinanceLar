import { Test, TestingModule } from '@nestjs/testing'
import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPrismaAbility } from '@casl/prisma'
import { PrismaService } from '../prisma/prisma.service.js'
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js'
import { FixedIncomeService } from './fixed-income.service.js'
import { CreateFixedIncomeDto } from './dto/create-fixed-income.dto.js'
import { UpdateFixedIncomeDto } from './dto/update-fixed-income.dto.js'


describe('FixedIncomeService', () => {
    let service: FixedIncomeService
    let ability: ReturnType<typeof createPrismaAbility>

    const prisma = {
        fixedIncome: {
            create: vi.fn(),
            findMany: vi.fn(),
            findUnique: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        },
    }

    const abilityService = {
        get ability() {
            return ability
        },
    }

    const setAbility = (rules: any[] = [
        { action: 'manage', subject: 'fixedIncome' },
    ]) => {
        ability = createPrismaAbility(rules)
    }

    beforeEach(async () => {
        vi.clearAllMocks()
        setAbility()

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                FixedIncomeService,
                { provide: PrismaService, useValue: prisma },
                { provide: CaslAbilityService, useValue: abilityService },
            ],
        }).compile()

        service = module.get<FixedIncomeService>(FixedIncomeService)
    })

    describe('create', () => {
        const dto = {
            amount: 100,
            description: 'Internet bill',
            createdBy: 7,
            familyId: 10,
        } as CreateFixedIncomeDto & {
            createdBy: number
            familyId: number
        }

        it('should create a fixed Income when the user is authorized', async () => {
            const createdIncome = { id: 1, ...dto }
            prisma.fixedIncome.create.mockResolvedValue(createdIncome)

            await expect(service.create(dto)).resolves.toEqual(createdIncome)

            expect(prisma.fixedIncome.create).toHaveBeenCalledWith({
                data: {
                    amount: dto.amount,
                    description: dto.description,
                    createdBy: dto.createdBy,
                    familyId: dto.familyId,
                },
            })
        })

        it('should throw ForbiddenException when the user cannot create fixed Incomes', () => {
            setAbility([])

            expect(() => service.create(dto)).toThrow(ForbiddenException)
            expect(prisma.fixedIncome.create).not.toHaveBeenCalled()
        })

        it.each([undefined, null, 0])(
            'should throw ForbiddenException when familyId is %s',
            (familyId) => {
                expect(() => service.create({ ...dto, familyId })).toThrow(
                    ForbiddenException,
                )
                expect(prisma.fixedIncome.create).not.toHaveBeenCalled()
            },
        )
    })

    describe('findAll', () => {
        it('should return accessible fixed Incomes', async () => {
            const Incomes = [{ id: 1 }, { id: 2 }]
            prisma.fixedIncome.findMany.mockResolvedValue(Incomes)

            await expect(service.findAll()).resolves.toEqual(Incomes)
            expect(prisma.fixedIncome.findMany).toHaveBeenCalledTimes(1)
        })

        it('should return an empty array when no fixed Incomes exist', async () => {
            prisma.fixedIncome.findMany.mockResolvedValue([])

            await expect(service.findAll()).resolves.toEqual([])
        })

        it('should throw ForbiddenException when the user cannot read fixed Incomes', () => {
            setAbility([])

            expect(() => service.findAll()).toThrow(ForbiddenException)
            expect(prisma.fixedIncome.findMany).not.toHaveBeenCalled()
        })
    })

    describe('findOne', () => {
        it('should return an accessible fixed Income', async () => {
            const Income = { id: 1, familyId: 10 }
            prisma.fixedIncome.findUnique.mockResolvedValue(Income)

            await expect(service.findOne(1)).resolves.toEqual(Income)
            expect(prisma.fixedIncome.findUnique).toHaveBeenCalledTimes(1)
        })

        it('should throw NotFoundException when the fixed Income does not exist or is inaccessible', async () => {
            prisma.fixedIncome.findUnique.mockResolvedValue(null)

            await expect(service.findOne(99)).rejects.toThrow(NotFoundException)
        })

        it('should throw ForbiddenException when the user cannot read fixed Incomes', async () => {
            setAbility([])

            await expect(service.findOne(1)).rejects.toThrow(ForbiddenException)
            expect(prisma.fixedIncome.findUnique).not.toHaveBeenCalled()
        })
    })

    describe('update', () => {
        const dto = {
            amount: 125,
            description: 'Updated internet bill',
        } as UpdateFixedIncomeDto

        it('should update an accessible fixed Income', async () => {
            const existingIncome = { id: 1, familyId: 10 }
            const updatedIncome = { ...existingIncome, ...dto }

            prisma.fixedIncome.findUnique.mockResolvedValue(existingIncome)
            prisma.fixedIncome.update.mockResolvedValue(updatedIncome)

            await expect(service.update(1, dto)).resolves.toEqual(updatedIncome)

            expect(prisma.fixedIncome.findUnique).toHaveBeenCalledTimes(1)
            expect(prisma.fixedIncome.update).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: expect.anything(),
                },
                data: dto,
            })
        })

        it('should throw ForbiddenException when the user cannot update fixed Incomes', async () => {
            setAbility([
                { action: 'read', subject: 'fixedIncome' },
            ])

            await expect(service.update(1, dto)).rejects.toThrow(ForbiddenException)
            expect(prisma.fixedIncome.update).not.toHaveBeenCalled()
        })

        it('should not update a fixed Income that does not exist or is inaccessible', async () => {
            prisma.fixedIncome.findUnique.mockResolvedValue(null)

            await expect(service.update(99, dto)).rejects.toThrow(NotFoundException)
            expect(prisma.fixedIncome.update).not.toHaveBeenCalled()
        })
    })

    describe('remove', () => {
        it('should delete an accessible fixed Income', async () => {
            prisma.fixedIncome.findUnique.mockResolvedValue({ id: 1, familyId: 10 })
            prisma.fixedIncome.delete.mockResolvedValue({ id: 1 })

            await expect(service.remove(1)).resolves.toBeUndefined()

            expect(prisma.fixedIncome.findUnique).toHaveBeenCalledTimes(1)
            expect(prisma.fixedIncome.delete).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: expect.anything(),
                },
            })
        })

        it('should throw ForbiddenException when the user cannot delete fixed Incomes', async () => {
            setAbility([
                { action: 'read', subject: 'fixedIncome' },
            ])

            await expect(service.remove(1)).rejects.toThrow(ForbiddenException)
            expect(prisma.fixedIncome.delete).not.toHaveBeenCalled()
        })

        it('should not delete a fixed Income that does not exist or is inaccessible', async () => {
            prisma.fixedIncome.findUnique.mockResolvedValue(null)

            await expect(service.remove(99)).rejects.toThrow(NotFoundException)
            expect(prisma.fixedIncome.delete).not.toHaveBeenCalled()
        })
    })
})