import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
  type AuthenticatedUser,
} from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreateInvoiceDto } from './dto/create-invoice.dto.js';
import { GetInvoicesQueryDto } from './dto/get-invoices-query.dto.js';
import { FinanceService } from './finance.service.js';

@Controller('invoices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvoicesController {
  constructor(private readonly financeService: FinanceService) {}

  @Post()
  @Roles(Role.FINANCE)
  create(
    @Body() dto: CreateInvoiceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.financeService.createInvoice(dto, user);
  }

  @Get()
  @Roles(Role.OWNER, Role.FINANCE)
  findAll(@Query() query: GetInvoicesQueryDto) {
    return this.financeService.findAllInvoices(query);
  }
}
