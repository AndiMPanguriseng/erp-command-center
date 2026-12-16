import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  JwtAuthGuard,
  Roles,
  RolesGuard,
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
  create(@Body() dto: CreateInvoiceDto) {
    return this.financeService.createInvoice(dto);
  }

  @Get()
  @Roles(Role.OWNER, Role.FINANCE)
  findAll(@Query() query: GetInvoicesQueryDto) {
    return this.financeService.findAllInvoices(query);
  }
}
