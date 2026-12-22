import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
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
import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { GetExpensesQueryDto } from './dto/get-expenses-query.dto.js';
import { RejectExpenseDto } from './dto/reject-expense.dto.js';
import { ExpensesService } from './expenses.service.js';

@Controller('expenses')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Post()
  @Roles(Role.FIELD_STAFF)
  create(
    @Body() dto: CreateExpenseDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expensesService.create(dto, user);
  }

  @Get()
  @Roles(Role.OWNER, Role.FINANCE, Role.FIELD_STAFF)
  findAll(
    @Query() query: GetExpensesQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expensesService.findAll(query, user);
  }

  @Patch(':id/approve')
  @Roles(Role.FINANCE, Role.OWNER)
  approve(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expensesService.approve(id, user);
  }

  @Patch(':id/reject')
  @Roles(Role.FINANCE, Role.OWNER)
  reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectExpenseDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expensesService.reject(id, dto, user);
  }
}
