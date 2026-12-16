import { Module } from '@nestjs/common';
import { FinanceService } from './finance.service.js';
import { InvoicesController } from './invoices.controller.js';
import { PaymentsController } from './payments.controller.js';

@Module({
  controllers: [InvoicesController, PaymentsController],
  providers: [FinanceService],
  exports: [FinanceService],
})
export class FinanceModule {}
