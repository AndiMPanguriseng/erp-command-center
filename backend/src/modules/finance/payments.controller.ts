import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
  type AuthenticatedUser,
} from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { FinanceService } from './finance.service.js';

@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(private readonly financeService: FinanceService) {}

  @Post()
  @Roles(Role.FINANCE)
  create(
    @Body() dto: CreatePaymentDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.financeService.createPayment(dto, user);
  }
}
