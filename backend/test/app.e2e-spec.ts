
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { describe, it, expect, beforeEach, afterAll, beforeAll } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../src/prisma/prisma.service';
import { AppModule } from '../src/app.module';

import request from 'supertest';

function assertTestDatabase() {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
        throw new Error('DATABASE_URL is not defined');
    }

    const url = new URL(databaseUrl);

    const isTestDatabase =
        url.port === '5433' &&
        url.pathname === '/financelar_test';

    if (!isTestDatabase) {
        throw new Error(
            `Unsafe database for E2E tests: ${url.host}${url.pathname}`,
        );
    }
}

describe('Users E2E', () => {
    let app: INestApplication;
    let prisma: PrismaService;

    beforeAll(async () => {
        assertTestDatabase();

        const moduleFixture: TestingModule =
            await Test.createTestingModule({
                imports: [AppModule],
            }).compile();

        app = moduleFixture.createNestApplication();

        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                transform: true,
            }),
        );

        await app.init();

        prisma = app.get(PrismaService);
    });

    beforeEach(async () => {
        await prisma.user.deleteMany();
    });

    afterAll(async () => {
        await app.close();
    });

    it('POST /users should create a user', async () => {
        const response = await request(app.getHttpServer())
            .post('/users')
            .send({
                name: 'João',
                email: 'joao@email.com',
                password: 'password',
            })
            .expect(201);

        expect(response.body).toHaveProperty('id');
        expect(response.body.name).toBe('João');
        expect(response.body.email).toBe('joao@email.com');

        const userInDatabase = await prisma.user.findUnique({
            where: {
                email: 'joao@email.com',
            },
        });

        expect(userInDatabase).not.toBeNull();
    });

    it('GET /users should return users', async () => {
        await prisma.user.create({
            data: {
                name: 'João',
                email: 'joao@email.com',
                password: 'password',
            },
        });

        await prisma.user.create({
            data: {
                name: 'Maria',
                email: 'maria@email.com',
                password: 'password',
            },
        });

        const response = await request(app.getHttpServer())
            .get('/users')
            .expect(200);

        expect(response.body).toHaveLength(2);

        expect(response.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    name: 'João',
                    email: 'joao@email.com',
                }),
                expect.objectContaining({
                    name: 'Maria',
                    email: 'maria@email.com',
                }),
            ]),
        );
    });

    it('GET /users/:id should return a user', async () => {
        const user = await prisma.user.create({
            data: {
                name: 'João',
                email: 'joao@email.com',
                password: 'password',
            },
        });

        const response = await request(app.getHttpServer())
            .get(`/users/${user.id}`)
            .expect(200);

        expect(response.body).toMatchObject({
            id: user.id,
            name: 'João',
            email: 'joao@email.com',
        });
    });


    it('GET /users/:id should return 404 for a non-existent user', async () => {
        await request(app.getHttpServer())
            .get('/users/0')
            .expect(404);
    });

    it('PATCH /users/:id should update a user', async () => {
        const user = await prisma.user.create({
            data: {
                name: 'João',
                email: 'joao@email.com',
                password: 'password',
            },
        });

        const response = await request(app.getHttpServer())
            .patch(`/users/${user.id}`)
            .send({
                name: 'João Atualizado',
            })
            .expect(200);

        expect(response.body.name).toBe('João Atualizado');

        const updatedUser = await prisma.user.findUnique({
            where: {
                id: user.id,
            },
        });

        expect(updatedUser?.name).toBe('João Atualizado');
    });

    it('DELETE /users/:id should delete a user', async () => {
        const user = await prisma.user.create({
            data: {
                name: 'João',
                email: 'joao@email.com',
                password: 'password',
            },
        });

        await request(app.getHttpServer())
            .delete(`/users/${user.id}`)
            .expect(200);

        const deletedUser = await prisma.user.findUnique({
            where: {
                id: user.id,
            },
        });

        expect(deletedUser).toBeNull();
    });
});