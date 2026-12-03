import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';
import {
    ConflictException,
    ForbiddenException,
    NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { accessibleBy } from '@casl/prisma';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';

vi.mock('@casl/prisma', () => ({
    accessibleBy: vi.fn(),
}));

describe('UsersService', () => {
    let service: UsersService;

    let prisma: {
        user: {
            create: ReturnType<typeof vi.fn>;
            findMany: ReturnType<typeof vi.fn>;
            findUnique: ReturnType<typeof vi.fn>;
            update: ReturnType<typeof vi.fn>;
            delete: ReturnType<typeof vi.fn>;
        };
    };

    let mockAbility: {
        can: ReturnType<typeof vi.fn>;
    };

    let mockOfType: ReturnType<typeof vi.fn>;

    beforeEach(async () => {
        prisma = {
            user: {
                create: vi.fn(),
                findMany: vi.fn(),
                findUnique: vi.fn(),
                update: vi.fn(),
                delete: vi.fn(),
            },
        };

        mockAbility = {
            can: vi.fn().mockReturnValue(true),
        };

        mockOfType = vi.fn().mockReturnValue({ id: 1 });
        vi.mocked(accessibleBy).mockReturnValue({
            ofType: mockOfType,
        } as any);

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: PrismaService,
                    useValue: prisma,
                },
                {
                    provide: CaslAbilityService,
                    useValue: {
                        ability: mockAbility,
                    },
                },
            ],
        }).compile();

        service = module.get<UsersService>(UsersService);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    describe('create', () => {
        it('It must create and return the user without the password.', async () => {
            const dto = {
                email: 'teste@example.com',
                password: 'password',
                name: 'John Teste',
            };

            const expectedUser = {
                id: 1,
                name: 'John Teste',
                email: 'teste@example.com',
                active: true,
                role: 'USER',
                familyId: null,
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            prisma.user.create.mockResolvedValue(expectedUser);

            const result = await service.create(dto);

            expect(result).toEqual(expectedUser);
            expect(mockAbility.can).toHaveBeenCalledWith('create', 'User');

            expect(prisma.user.create).toHaveBeenCalledWith({
                data: {
                    ...dto,
                    password: expect.any(String),
                },
                omit: {
                    password: true,
                },
            });

            const prismaCallArg = prisma.user.create.mock.calls[0][0];
            const isPasswordHashed = await bcrypt.compare(
                dto.password,
                prismaCallArg.data.password,
            );
            expect(isPasswordHashed).toBe(true);
            expect(prisma.user.create).toHaveBeenCalledTimes(1);
        });

        it('should throw ForbiddenException when user lacks create permission', async () => {
            mockAbility.can.mockReturnValue(false);

            await expect(
                service.create({
                    email: 'teste@example.com',
                    password: 'password',
                    name: 'John Teste',
                }),
            ).rejects.toThrow(ForbiddenException);

            expect(prisma.user.create).not.toHaveBeenCalled();
        });

        it('should throw ConflictException when email already exists', async () => {
            const dto = {
                email: 'teste@example.com',
                password: 'password',
                name: 'John Teste',
            };

            const prismaError = new Prisma.PrismaClientKnownRequestError(
                'Unique constraint failed',
                {
                    code: 'P2002',
                    clientVersion: 'test',
                    meta: {
                        target: ['email'],
                    },
                },
            );

            prisma.user.create.mockRejectedValue(prismaError);

            await expect(service.create(dto)).rejects.toThrow(
                ConflictException,
            );
        });
    });

    describe('findAll', () => {
        it('should return all users within ABAC scope', async () => {
            const expectedUsers = [
                {
                    id: 1,
                    name: 'João',
                    email: 'joao@email.com',
                    createdAt: new Date(),
                },
                {
                    id: 2,
                    name: 'Maria',
                    email: 'maria@email.com',
                    createdAt: new Date(),
                },
            ];

            const caslFilter = { familyId: 10 };
            mockOfType.mockReturnValue(caslFilter);
            prisma.user.findMany.mockResolvedValue(expectedUsers);

            const result = await service.findAll();

            expect(result).toEqual(expectedUsers);
            expect(mockAbility.can).toHaveBeenCalledWith('read', 'User');
            expect(accessibleBy).toHaveBeenCalledWith(mockAbility, 'read');
            expect(mockOfType).toHaveBeenCalledWith('User');
            expect(prisma.user.findMany).toHaveBeenCalledWith({
                where: { AND: [caslFilter] },
                omit: {
                    password: true,
                },
            });
            expect(prisma.user.findMany).toHaveBeenCalledTimes(1);
        });

        it('should return an empty array when no users exist', async () => {
            const caslFilter = { familyId: 10 };
            mockOfType.mockReturnValue(caslFilter);
            prisma.user.findMany.mockResolvedValue([]);

            const result = await service.findAll();

            expect(result).toEqual([]);
            expect(prisma.user.findMany).toHaveBeenCalledWith({
                where: { AND: [caslFilter] },
                omit: {
                    password: true,
                },
            });
        });

        it('should throw ForbiddenException when user lacks read permission', async () => {
            mockAbility.can.mockReturnValue(false);

            await expect(service.findOne(1)).rejects.toThrow(
                ForbiddenException
            );

            expect(prisma.user.findMany).not.toHaveBeenCalled();
        });
    });

    describe('findOne', () => {
        it('should return a user by id', async () => {
            const expectedUser = {
                id: 1,
                name: 'João',
                email: 'joao@email.com',
                active: true,
                role: 'USER',
                familyId: null,
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            const caslFilter = { familyId: 10 };
            mockOfType.mockReturnValue(caslFilter);
            prisma.user.findUnique.mockResolvedValue(expectedUser);

            const result = await service.findOne(1);

            expect(result).toEqual(expectedUser);
            expect(mockAbility.can).toHaveBeenCalledWith('read', 'User');
            expect(accessibleBy).toHaveBeenCalledWith(mockAbility, 'read');
            expect(mockOfType).toHaveBeenCalledWith('User');
            expect(prisma.user.findUnique).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: [caslFilter],
                },
                omit: {
                    password: true,
                },
            });
        });

        it('should throw ForbiddenException when user lacks read permission', async () => {
            mockAbility.can.mockReturnValue(false);

            await expect(service.findOne(1)).rejects.toThrow(
                ForbiddenException,
            );
            expect(prisma.user.findUnique).not.toHaveBeenCalled();
        });

        it('should throw NotFoundException when user does not exist', async () => {
            const caslFilter = { familyId: 10 };
            mockOfType.mockReturnValue(caslFilter);
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(service.findOne(0)).rejects.toThrow(NotFoundException);

            expect(prisma.user.findUnique).toHaveBeenCalledWith({
                where: {
                    id: 0,
                    AND: [caslFilter],
                },
                omit: {
                    password: true,
                },
            });
        });
    });

    describe('update', () => {
        it('should update a user', async () => {
            const dto = {
                name: 'João Atualizado',
            };

            const existingUser = {
                id: 1,
                name: 'João',
                email: 'joao@email.com',
                active: true,
                role: 'USER',
                familyId: null,
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            const expectedUser = {
                ...existingUser,
                name: 'João Atualizado',
            };

            const caslFilter = { id: 1 };
            mockOfType.mockReturnValue(caslFilter);
            prisma.user.findUnique.mockResolvedValue(existingUser);
            prisma.user.update.mockResolvedValue(expectedUser);

            const result = await service.update(1, dto);

            expect(result).toEqual(expectedUser);
            expect(mockAbility.can).toHaveBeenCalledWith('update', 'User');
            expect(accessibleBy).toHaveBeenCalledWith(mockAbility, 'update');
            expect(mockOfType).toHaveBeenCalledWith('User');

            expect(prisma.user.update).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: [caslFilter],
                },
                data: dto,
                omit: {
                    password: true,
                },
            });
        });

        it('should throw ForbiddenException when user lacks update permission', async () => {
            mockAbility.can.mockReturnValue(false);

            await expect(
                service.update(1, { name: 'João Atualizado' }),
            ).rejects.toThrow(ForbiddenException);

            expect(prisma.user.findUnique).not.toHaveBeenCalled();
            expect(prisma.user.update).not.toHaveBeenCalled();
        });

        it('should throw NotFoundException when updating a non-existent user', async () => {
            const caslFilter = { id: 1 };
            mockOfType.mockReturnValue(caslFilter);
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(
                service.update(0, { name: 'Novo nome' }),
            ).rejects.toThrow(NotFoundException);

            expect(prisma.user.update).not.toHaveBeenCalled();
        });
    });

    describe('remove', () => {
        it('should remove a user', async () => {
            const expectedUser = {
                id: 1,
                name: 'João',
                email: 'joao@email.com',
                active: true,
                role: 'USER',
                familyId: null,
                createdAt: new Date(),
                updatedAt: new Date(),
            };

            const caslFilter = { familyId: 10 };
            mockOfType.mockReturnValue(caslFilter);
            prisma.user.findUnique.mockResolvedValue(expectedUser);
            prisma.user.delete.mockResolvedValue(expectedUser);

            const result = await service.remove(1);

            expect(result).toBe(undefined);
            expect(mockAbility.can).toHaveBeenCalledWith('delete', 'User');
            expect(accessibleBy).toHaveBeenCalledWith(mockAbility, 'delete');
            expect(mockOfType).toHaveBeenCalledWith('User');

            
            expect(prisma.user.findUnique).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: [caslFilter],
                },
                omit: {
                    password: true,
                },
            });

            expect(prisma.user.delete).toHaveBeenCalledWith({
                where: {
                    id: 1,
                    AND: [caslFilter],
                }
            });
        });

        it('should throw ForbiddenException when user lacks delete permission', async () => {
            mockAbility.can.mockReturnValue(false);

            await expect(service.remove(1)).rejects.toThrow(ForbiddenException);

            expect(prisma.user.findUnique).not.toHaveBeenCalled();
            expect(prisma.user.delete).not.toHaveBeenCalled();
        });

        it('should throw NotFoundException when removing a non-existent user', async () => {
            const caslFilter = { familyId: 10 };
            mockOfType.mockReturnValue(caslFilter);
            prisma.user.findUnique.mockResolvedValue(null);

            await expect(service.remove(0)).rejects.toThrow(NotFoundException);

            expect(prisma.user.delete).not.toHaveBeenCalled();
        });
    });
});