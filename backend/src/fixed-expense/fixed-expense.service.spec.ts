import { Test, TestingModule } from '@nestjs/testing'
import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPrismaAbility } from '@casl/prisma'

import { FixedExpenseService } from './fixed-expense.service.js'
import { PrismaService } from '../prisma/prisma.service.js'
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js'
import { CreateFixedExpenseDto } from './dto/create-fixed-expense.dto.js'
import { UpdateFixedExpenseDto } from './dto/update-fixed-expense.dto.js'

describe('FixedExpenseService', () => {
    let service: FixedExpenseService
    let ability: ReturnType<typeof createPrismaAbility>

    const prisma = {
        fixedExpense: {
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
        { action: 'manage', subject: 'fixedExpense' },
    ]) => {
        ability = createPrismaAbility(rules)
    }

    beforeEach(async () => {
        vi.clearAllMocks()
        setAbility()

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                FixedExpenseService,
                { provide: PrismaService, useValue: prisma },
                { provide: CaslAbilityService, useValue: abilityService },
            ],
        }).compile()

        service = module.get<FixedExpenseService>(FixedExpenseService)
    })

    describe('create', () => {
        const dto = {
            amount: 100,
            description: 'Internet bill',
            createdBy: 7,
            familyId: 10,
        } as CreateFixedExpenseDto & {
            createdBy: number
            familyId: number
        }

        it('should create a fixed expense when the user is authorized', async () => {
            const createdExpense = { id: 1, ...dto }
            prisma.fixedExpense.create.mockResolvedValue(createdExpense)

            await expect(service.create(dto)).resolves.toEqual(createdExpense)

            expect(prisma.fixedExpense.create).toHaveBeenCalledWith({
                data: {
                    amount: dto.amount,
                    description: dto.description,
                    createdBy: dto.createdBy,
                    familyId: dto.familyId,
                },
            })
        })

        it('should throw ForbiddenException when the user cannot create fixed expenses', () => {
            setAbility([])

            expect(() => service.create(dto)).toThrow(ForbiddenException)
            expect(prisma.fixedExpense.create).not.toHaveBeenCalled()
        })

        it.each([undefined, null, 0])(
            'should throw ForbiddenException when familyId is %s',
            (familyId) => {
                expect(() => service.create({ ...dto, familyId })).toThrow(
                    ForbiddenException,
                )
                expect(prisma.fixedExpense.create).not.toHaveBeenCalled()
            },
        )
    })

    describe('findAll', () => {
        it('should return accessible fixed expenses', async () => {
            const expenses = [{ id: 1 }, { id: 2 }]
            prisma.fixedExpense.findMany.mockResolvedValue(expenses)

            await expect(service.findAll()).resolves.toEqual(expenses)
            expect(prisma.fixedExpense.findMany).toHaveBeenCalledTimes(1)
        })

        it('should return an empty array when no fixed expenses exist', async () => {
            prisma.fixedExpense.findMany.mockResolvedValue([])

            await expect(service.findAll()).resolves.toEqual([])
        })

        it('should throw ForbiddenException when the user cannot read fixed expenses', () => {
            setAbility([])

            expect(() => service.findAll()).toThrow(ForbiddenException)
            expect(prisma.fixedExpense.findMany).not.toHaveBeenCalled()
        })
    })

    describe('findOne', () => {
        it('should return an accessible fixed expense', async () => {
            const expense = { id: 1, familyId: 10 }
            prisma.fixedExpense.findUnique.mockResolvedValue(expense)

            await expect(service.findOne(1)).resolves.toEqual(expense)
            expect(prisma.fixedExpense.findUnique).toHaveBeenCalledTimes(1)
        })

        it('should throw NotFoundException when the fixed expense does not exist or is inaccessible', async () => {
            prisma.fixedExpense.findUnique.mockResolvedValue(null)

            await expect(service.findOne(99)).rejects.toThrow(NotFoundException)
        })

        it('should throw ForbiddenException when the user cannot read fixed expenses', async () => {
            setAbility([])

            await expect(service.findOne(1)).rejects.toThrow(ForbiddenException)
            expect(prisma.fixedExpense.findUnique).not.toHaveBeenCalled()
        })
    })

    describe('update', () => {
        const dto = {
            amount: 125,
            description: 'Updated internet bill',
        } as UpdateFixedExpenseDto

        it('should update an accessible fixed expense', async () => {
            const existingExpense = { id: 1, familyId: 10 }
            const updatedExpense = { ...existingExpense, ...dto }

            prisma.fixedExpense.findUnique.mockResolvedValue(existingExpense)
            prisma.fixedExpense.update.mockResolvedValue(updatedExpense)

            await expect(service.update(1, dto)).resolves.toEqual(updatedExpense)

            expect(prisma.fixedExpense.findUnique).toHaveBeenCalledTimes(1)
            expect(prisma.fixedExpense.update).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: expect.anything(),
                },
                data: dto,
            })
        })

        it('should throw ForbiddenException when the user cannot update fixed expenses', async () => {
            setAbility([
                { action: 'read', subject: 'fixedExpense' },
            ])

            await expect(service.update(1, dto)).rejects.toThrow(ForbiddenException)
            expect(prisma.fixedExpense.update).not.toHaveBeenCalled()
        })

        it('should not update a fixed expense that does not exist or is inaccessible', async () => {
            prisma.fixedExpense.findUnique.mockResolvedValue(null)

            await expect(service.update(99, dto)).rejects.toThrow(NotFoundException)
            expect(prisma.fixedExpense.update).not.toHaveBeenCalled()
        })
    })

    describe('remove', () => {
        it('should delete an accessible fixed expense', async () => {
            prisma.fixedExpense.findUnique.mockResolvedValue({ id: 1, familyId: 10 })
            prisma.fixedExpense.delete.mockResolvedValue({ id: 1 })

            await expect(service.remove(1)).resolves.toBeUndefined()

            expect(prisma.fixedExpense.findUnique).toHaveBeenCalledTimes(1)
            expect(prisma.fixedExpense.delete).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: expect.anything(),
                },
            })
        })

        it('should throw ForbiddenException when the user cannot delete fixed expenses', async () => {
            setAbility([
                { action: 'read', subject: 'fixedExpense' },
            ])

            await expect(service.remove(1)).rejects.toThrow(ForbiddenException)
            expect(prisma.fixedExpense.delete).not.toHaveBeenCalled()
        })

        it('should not delete a fixed expense that does not exist or is inaccessible', async () => {
            prisma.fixedExpense.findUnique.mockResolvedValue(null)

            await expect(service.remove(99)).rejects.toThrow(NotFoundException)
            expect(prisma.fixedExpense.delete).not.toHaveBeenCalled()
        })
    })
})