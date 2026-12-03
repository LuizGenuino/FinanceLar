
import {
    ForbiddenException,
    NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TransactionService } from './transaction.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';

// Mock the CASL Prisma filter
vi.mock('@casl/prisma', () => ({
    accessibleBy: vi.fn(() => ({
        ofType: vi.fn(() => ({ mockFilter: true })),
    })),
}));

import { accessibleBy } from '@casl/prisma';

describe('TransactionService', () => {
    let service: TransactionService;

    let prismaService: {
        transaction: {
            create: ReturnType<typeof vi.fn>;
            findMany: ReturnType<typeof vi.fn>;
            findUnique: ReturnType<typeof vi.fn>;
            update: ReturnType<typeof vi.fn>;
            delete: ReturnType<typeof vi.fn>;
        };
    };

    let abilityService: {
        ability: {
            can: ReturnType<typeof vi.fn>;
        };
    };

    const transaction = {
        id: 1,
        amount: 100,
        description: 'Groceries',
        type: 'EXPENSE',
        userId: 10,
        familyId: 20,
    };

    beforeEach(async () => {
        vi.clearAllMocks();

        prismaService = {
            transaction: {
                create: vi.fn(),
                findMany: vi.fn(),
                findUnique: vi.fn(),
                update: vi.fn(),
                delete: vi.fn(),
            },
        };

        abilityService = {
            ability: {
                can: vi.fn().mockReturnValue(true),
            },
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TransactionService,
                {
                    provide: PrismaService,
                    useValue: prismaService,
                },
                {
                    provide: CaslAbilityService,
                    useValue: abilityService,
                },
            ],
        }).compile();

        service = module.get<TransactionService>(TransactionService);
    });

    describe('create', () => {
        const createDto = {
            amount: 100,
            description: 'Groceries',
            type: 'EXPENSE',
            createdBy: 10,
            familyId: 20,
        } as any;

        it('should create a transaction', async () => {
            prismaService.transaction.create.mockResolvedValue(transaction);

            const result = await service.create(createDto);

            expect(result).toEqual(transaction);
            expect(prismaService.transaction.create).toHaveBeenCalledWith({
                data: {
                    amount: createDto.amount,
                    description: createDto.description,
                    userId: createDto.createdBy,
                    familyId: createDto.familyId,
                    type: createDto.type,
                },
            });
        });

        it('should throw ForbiddenException when creation is not allowed', () => {
            abilityService.ability.can.mockReturnValue(false);

            expect(() => service.create(createDto)).toThrow(
                ForbiddenException,
            );

            expect(prismaService.transaction.create).not.toHaveBeenCalled();
        });

        it('should throw ForbiddenException when familyId is missing', () => {
            expect(() =>
                service.create({
                    ...createDto,
                    familyId: null,
                }),
            ).toThrow(ForbiddenException);

            expect(prismaService.transaction.create).not.toHaveBeenCalled();
        });
    });

    describe('findAll', () => {
        it('should return authorized transactions', async () => {
            prismaService.transaction.findMany.mockResolvedValue([transaction]);

            const result = await service.findAll();

            expect(result).toEqual([transaction]);
            expect(prismaService.transaction.findMany).toHaveBeenCalledWith({
                where: {
                    AND: { mockFilter: true },
                },
            });

            expect(accessibleBy).toHaveBeenCalledWith(
                abilityService.ability,
                'read',
            );
        });

        it('should throw ForbiddenException when reading is not allowed', () => {
            abilityService.ability.can.mockReturnValue(false);

            expect(() => service.findAll()).toThrow(ForbiddenException);

            expect(prismaService.transaction.findMany).not.toHaveBeenCalled();
        });
    });

    describe('findOne', () => {
        it('should return a transaction by id', async () => {
            prismaService.transaction.findUnique.mockResolvedValue(transaction);

            const result = await service.findOne(1);

            expect(result).toEqual(transaction);
            expect(prismaService.transaction.findUnique).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: { mockFilter: true },
                },
            });
        });

        it('should throw NotFoundException when transaction does not exist', async () => {
            prismaService.transaction.findUnique.mockResolvedValue(null);

            await expect(service.findOne(999)).rejects.toThrow(
                NotFoundException,
            );
        });

        it('should throw ForbiddenException when reading is not allowed', async () => {
            abilityService.ability.can.mockReturnValue(false);

            await expect(service.findOne(1)).rejects.toThrow(
                ForbiddenException,
            );

            expect(prismaService.transaction.findUnique).not.toHaveBeenCalled();
        });
    });

    describe('update', () => {
        it('should update an existing transaction', async () => {
            const updateDto = {
                description: 'Updated transaction',
            };

            prismaService.transaction.findUnique.mockResolvedValue(transaction);
            prismaService.transaction.update.mockResolvedValue({
                ...transaction,
                ...updateDto,
            });

            const result = await service.update(1, updateDto as any);

            expect(result.description).toBe(updateDto.description);

            expect(prismaService.transaction.update).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: { mockFilter: true },
                },
                data: updateDto,
            });

            expect(accessibleBy).toHaveBeenCalledWith(
                abilityService.ability,
                'update',
            );
        });

        it('should throw ForbiddenException when updating is not allowed', async () => {
            abilityService.ability.can.mockImplementation(
                (action: string) => action !== 'update',
            );

            await expect(
                service.update(1, {} as any),
            ).rejects.toThrow(ForbiddenException);

            expect(prismaService.transaction.update).not.toHaveBeenCalled();
        });

        it('should throw NotFoundException when transaction does not exist', async () => {
            prismaService.transaction.findUnique.mockResolvedValue(null);

            await expect(
                service.update(999, {} as any),
            ).rejects.toThrow(NotFoundException);

            expect(prismaService.transaction.update).not.toHaveBeenCalled();
        });

        it('should not update when the user cannot read the transaction', async () => {
            abilityService.ability.can.mockImplementation(
                (action: string) => action !== 'read',
            );

            await expect(
                service.update(1, {} as any),
            ).rejects.toThrow(ForbiddenException);

            expect(prismaService.transaction.update).not.toHaveBeenCalled();
        });
    });

    describe('remove', () => {
        it('should delete an existing transaction', async () => {
            prismaService.transaction.findUnique.mockResolvedValue(transaction);
            prismaService.transaction.delete.mockResolvedValue(transaction);

            await expect(service.remove(1)).resolves.toBeUndefined();

            expect(prismaService.transaction.delete).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: { mockFilter: true },
                },
            });

            expect(accessibleBy).toHaveBeenCalledWith(
                abilityService.ability,
                'delete',
            );
        });

        it('should throw ForbiddenException when deletion is not allowed', async () => {
            abilityService.ability.can.mockImplementation(
                (action: string) => action !== 'delete',
            );

            await expect(service.remove(1)).rejects.toThrow(
                ForbiddenException,
            );

            expect(prismaService.transaction.delete).not.toHaveBeenCalled();
        });

        it('should throw NotFoundException when transaction does not exist', async () => {
            prismaService.transaction.findUnique.mockResolvedValue(null);

            await expect(service.remove(999)).rejects.toThrow(
                NotFoundException,
            );

            expect(prismaService.transaction.delete).not.toHaveBeenCalled();
        });

        it('should not delete when the user cannot read the transaction', async () => {
            abilityService.ability.can.mockImplementation(
                (action: string) => action !== 'read',
            );

            await expect(service.remove(1)).rejects.toThrow(
                ForbiddenException,
            );

            expect(prismaService.transaction.delete).not.toHaveBeenCalled();
        });
    });
});
