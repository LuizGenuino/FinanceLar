
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
import { PrismaService } from '../prisma/prisma.service.js';


describe('UsersService', () => {
    let service: UsersService;
    let prisma: {
        user: {
            findMany: ReturnType<typeof vi.fn>;
        };
    };

    beforeEach(async () => {
        prisma = {
            user: {
                findMany: vi.fn(),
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

    it('should return users', async () => {
        const users = [

            {
                "id": 2,
                "email": "user@example.com",
                "password": "$2b$10$stZg5VTJe7xE68ckTGUDVe9CCXX591c1T1gZI/J9N933r9NfKW4yK",
                "name": "John Doe",
                "active": true,
                "role": "USER",
                "familyId": null
            }
        ];

        prisma.user.findMany.mockResolvedValue(users);

        const result = await service.findAll();

        expect(result).toEqual(users);
        expect(prisma.user.findMany).toHaveBeenCalled();
    });
});
