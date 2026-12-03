import { Test, TestingModule } from '@nestjs/testing'
import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { createPrismaAbility } from '@casl/prisma'
import { accessibleBy } from '@casl/prisma'
import { BudgetService } from './budget.service.js'
import { PrismaService } from '../prisma/prisma.service.js'
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js'
import { CreateBudgetDto } from './dto/create-budget.dto.js'
import { UpdateBudgetDto } from './dto/update-budget.dto.js'

describe('BudgetService', () => {
    let service: BudgetService

    const prisma = {
        budget: {
            create: vi.fn(),
            findMany: vi.fn(),
            findUnique: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        },
    }

    let ability: ReturnType<typeof createPrismaAbility>

    const abilityService = {
        get ability() {
            return ability
        },
    }

    const allowedRules = [
        { action: 'manage', subject: 'Budget' },
    ]

    const setAbility = (rules: typeof allowedRules = allowedRules) => {
        ability = createPrismaAbility(rules)
    }

    beforeEach(async () => {
        vi.clearAllMocks()
        setAbility()

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                BudgetService,
                { provide: PrismaService, useValue: prisma },
                { provide: CaslAbilityService, useValue: abilityService },
            ],
        }).compile()

        service = module.get<BudgetService>(BudgetService)
    })

    describe('create', () => {
        const dto = {
            fixedLimit: 1000,
            monthlyIncome: 5000,
            variableLimit: 1500,
            familyId: 10,
        } as CreateBudgetDto & { familyId: number }

        it('cria um orçamento quando tem permissão e familyId', async () => {
            const created = { id: 1, ...dto }
            prisma.budget.create.mockResolvedValue(created)

            await expect(service.create(dto)).resolves.toEqual(created)

            expect(prisma.budget.create).toHaveBeenCalledWith({
                data: {
                    fixedLimit: dto.fixedLimit,
                    monthlyIncome: dto.monthlyIncome,
                    variableLimit: dto.variableLimit,
                    familyId: dto.familyId,
                },
            })
        })

        it('lança ForbiddenException quando não tem permissão', () => {
            setAbility([])

            expect(() => service.create(dto)).toThrow(ForbiddenException)
            expect(prisma.budget.create).not.toHaveBeenCalled()
        })

        it.each([undefined, null, 0])(
            'lança ForbiddenException quando familyId é %s',
            (familyId) => {
                expect(() =>
                    service.create({ ...dto, familyId }),
                ).toThrow(ForbiddenException)

                expect(prisma.budget.create).not.toHaveBeenCalled()
            },
        )
    })

    describe('findAll', () => {
        it('retorna os orçamentos acessíveis', async () => {
            const budgets = [{ id: 1 }, { id: 2 }]
            prisma.budget.findMany.mockResolvedValue(budgets)

            await expect(service.findAll()).resolves.toEqual(budgets)

            expect(prisma.budget.findMany).toHaveBeenCalledWith({
                where: {
                    AND: accessibleBy(ability, 'read').ofType('Budget'),
                },
            })
        })

        it('retorna uma lista vazia quando não há orçamentos', async () => {
            prisma.budget.findMany.mockResolvedValue([])

            await expect(service.findAll()).resolves.toEqual([])
        })

        it('lança ForbiddenException sem permissão de leitura', () => {
            setAbility([])

            expect(() => service.findAll()).toThrow(ForbiddenException)
            expect(prisma.budget.findMany).not.toHaveBeenCalled()
        })
    })

    describe('findOne', () => {
        it('retorna o orçamento acessível pelo id', async () => {
            const budget = { id: 1, familyId: 10 }
            prisma.budget.findUnique.mockResolvedValue(budget)

            await expect(service.findOne(1)).resolves.toEqual(budget)

            expect(prisma.budget.findUnique).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: accessibleBy(ability, 'read').ofType('Budget'),
                },
            })
        })

        it('lança NotFoundException quando o orçamento não existe ou não é acessível', async () => {
            prisma.budget.findUnique.mockResolvedValue(null)

            await expect(service.findOne(99)).rejects.toThrow(NotFoundException)
        })

        it('lança ForbiddenException sem permissão de leitura', async () => {
            setAbility([])

            await expect(service.findOne(1)).rejects.toThrow(ForbiddenException)
            expect(prisma.budget.findUnique).not.toHaveBeenCalled()
        })
    })

    describe('update', () => {
        const dto = {
            fixedLimit: 1200,
        } as UpdateBudgetDto

        it('atualiza um orçamento acessível', async () => {
            const budget = { id: 1, familyId: 10 }
            const updated = { ...budget, fixedLimit: 1200 }

            prisma.budget.findUnique.mockResolvedValue(budget)
            prisma.budget.update.mockResolvedValue(updated)

            await expect(service.update(1, dto)).resolves.toEqual(updated)

            expect(prisma.budget.findUnique).toHaveBeenCalledTimes(1)
            expect(prisma.budget.update).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: accessibleBy(ability, 'update').ofType('Budget'),
                },
                data: dto,
            })
        })

        it('lança ForbiddenException sem permissão de atualização', async () => {
            setAbility([])

            await expect(service.update(1, dto)).rejects.toThrow(ForbiddenException)

            expect(prisma.budget.findUnique).not.toHaveBeenCalled()
            expect(prisma.budget.update).not.toHaveBeenCalled()
        })

        it('não atualiza quando o orçamento não existe ou não é acessível', async () => {
            prisma.budget.findUnique.mockResolvedValue(null)

            await expect(service.update(99, dto)).rejects.toThrow(NotFoundException)
            expect(prisma.budget.update).not.toHaveBeenCalled()
        })
    })

    describe('remove', () => {
        it('exclui um orçamento acessível', async () => {
            prisma.budget.findUnique.mockResolvedValue({ id: 1, familyId: 10 })
            prisma.budget.delete.mockResolvedValue({ id: 1 })

            await expect(service.remove(1)).resolves.toBeUndefined()

            expect(prisma.budget.findUnique).toHaveBeenCalledTimes(1)
            expect(prisma.budget.delete).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: accessibleBy(ability, 'delete').ofType('Budget'),
                },
            })
        })

        it('lança ForbiddenException sem permissão de exclusão', async () => {
            setAbility([])

            await expect(service.remove(1)).rejects.toThrow(ForbiddenException)

            expect(prisma.budget.findUnique).not.toHaveBeenCalled()
            expect(prisma.budget.delete).not.toHaveBeenCalled()
        })

        it('não exclui quando o orçamento não existe ou não é acessível', async () => {
            prisma.budget.findUnique.mockResolvedValue(null)

            await expect(service.remove(99)).rejects.toThrow(NotFoundException)
            expect(prisma.budget.delete).not.toHaveBeenCalled()
        })
    })
})