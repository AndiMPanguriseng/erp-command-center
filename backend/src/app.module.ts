import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuditModule } from './modules/audit/audit.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { ClientsModule } from './modules/clients/clients.module.js';
import { ContractsModule } from './modules/contracts/contracts.module.js';
import { DashboardModule } from './modules/dashboard/dashboard.module.js';
import { ExpensesModule } from './modules/expenses/expenses.module.js';
import { FinanceModule } from './modules/finance/finance.module.js';
import { ProjectsModule } from './modules/projects/projects.module.js';
import { QuotationsModule } from './modules/quotations/quotations.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    ClientsModule,
    QuotationsModule,
    ContractsModule,
    ProjectsModule,
    ExpensesModule,
    FinanceModule,
    DashboardModule,
    AuditModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
