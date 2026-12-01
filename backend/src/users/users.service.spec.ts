
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';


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

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: PrismaService,
                    useValue: prisma,
                },
            ],
        }).compile();

        service = module.get<UsersService>(UsersService);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('It must create and return the user without the password.', async () => {

        const dto = {
            email: "teste@example.com",
            password: "password",
            name: "John Teste"
        }

        const expectedUser = {
            id: 1,
            name: "John Teste",
            email: "teste@example.com",
            active: true,
            role: "USER",
            familyId: null,
            createdAt: new Date(),
            updatedAt: new Date(),
        };


        prisma.user.create.mockResolvedValue(expectedUser);

        const result = await service.create(dto);

        expect(result).toEqual(expectedUser);

        expect(prisma.user.create).toHaveBeenCalledWith({
            data: {
                ...dto,
                password: expect.any(String),
            },
            omit: {
                password: true,
            }

        });

        const prismaCallArg = prisma.user.create.mock.calls[0][0];
        const isPasswordHashed = await bcrypt.compare(dto.password, prismaCallArg.data.password);
        expect(isPasswordHashed).toBe(true);
        expect(prisma.user.create).toHaveBeenCalledTimes(1);
    });

    it('should throw ConflictException when email already exists', async () => {
        const dto = {
            email: "teste@example.com",
            password: "password",
            name: "John Teste"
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


    it('should return all users', async () => {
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

        prisma.user.findMany.mockResolvedValue(expectedUsers);

        const result = await service.findAll();

        expect(result).toEqual(expectedUsers);

        expect(prisma.user.findMany).toHaveBeenCalledTimes(1);
    });

    it('should return an empty array when no users exist', async () => {
        prisma.user.findMany.mockResolvedValue([]);

        const result = await service.findAll();

        expect(result).toEqual([]);
    });

    it('should return a user by id', async () => {
        const expectedUser = {
            id: 1,
            name: 'João',
            email: 'joao@email.com',
            password: 'hashed_password',
            active: true,
            role: "USER",
            familyId: null,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        prisma.user.findUnique.mockResolvedValue(expectedUser);

        const result = await service.findOne(1);

        expect(result).toEqual(expectedUser);

        expect(prisma.user.findUnique).toHaveBeenCalledWith({
            where: {
                id: 1,
            },
            omit: {
                password: true,
            },
        });
    });

    it('should throw NotFoundException when user does not exist', async () => {
        prisma.user.findUnique.mockResolvedValue(null);

        await expect(service.findOne(0)).rejects.toThrow(
            NotFoundException
        );

        expect(prisma.user.findUnique).toHaveBeenCalledWith({
            where: {
                id: 0,
            },
            omit: {
                password: true,
            },
        });
    });

    it('should update a user', async () => {
        const dto = {
            name: 'João Atualizado',
        };

        const expectedUser = {
            id: 1,
            name: 'João Atualizado',
            email: 'joao@email.com',
            password: 'hashed_password',
            active: true,
            role: "USER",
            familyId: null,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        vi.spyOn(service, 'findOne').mockResolvedValue(expectedUser as any);

        prisma.user.update.mockResolvedValue(expectedUser);

        const result = await service.update(1, dto);

        expect(result).toEqual(expectedUser);

        expect(prisma.user.update).toHaveBeenCalledWith({
            where: {
                id: 1,
            },
            data: dto,
        });
    });

    it('should throw NotFoundException when updating a non-existent user', async () => {
        prisma.user.findUnique.mockResolvedValue(null);

        await expect(
            service.update(0, { name: 'Novo nome' }),
        ).rejects.toThrow(NotFoundException);

        expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('should remove a user', async () => {
        const expectedUser = {
            id: 1,
            name: 'João',
            email: 'joao@email.com',
            password: 'hashed_password',
            active: true,
            role: "USER",
            familyId: null,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        vi.spyOn(service, 'findOne').mockResolvedValue(expectedUser as any);

        prisma.user.delete.mockResolvedValue(expectedUser);

        const result = await service.remove(1);

        expect(result).toEqual(expectedUser);

        expect(prisma.user.delete).toHaveBeenCalledWith({
            where: {
                id: 1,
            },
        });
    });


    it('should throw NotFoundException when removing a non-existent user', async () => {
        prisma.user.findUnique.mockResolvedValue(null);

        await expect(service.remove(0)).rejects.toThrow(
            NotFoundException,
        );

        expect(prisma.user.delete).not.toHaveBeenCalled();
    });
});
