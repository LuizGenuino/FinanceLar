import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CaslModule } from './casl/casl.module.js';
import { FamilyModule } from './family/family.module.js';
import { BudgetModule } from './budget/budget.module.js';
import { FixedExpenseModule } from './fixed-expense/fixed-expense.module.js';
import { FixedIncomeModule } from './fixed-income/fixed-income.module.js';
import { TransactionModule } from './transaction/transaction.module.js';
import { InviteModule } from './invite/invite.module.js'

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
    imports: [
        // Distributed tracing, auto-correlated logs, request/job metrics, error
        // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
        // then run `npx @nestjs/observe link` to write your key pair into .env.
        ConfigModule.forRoot({ isGlobal: true }),
        ObserveModule.forRoot({
            appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
            appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
            serviceId: 'backend',
        }),
        PrismaModule,
        UsersModule,
        AuthModule,
        CaslModule,
        FamilyModule,
        BudgetModule,
        FixedExpenseModule,
        FixedIncomeModule,
        TransactionModule,
        InviteModule
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule { }
