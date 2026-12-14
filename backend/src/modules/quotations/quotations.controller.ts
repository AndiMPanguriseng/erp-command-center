import {
  Body,
  Controller,
  Get,
  Param,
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
import { CreateQuotationDto } from './dto/create-quotation.dto.js';
import { GetQuotationsQueryDto } from './dto/get-quotations-query.dto.js';
import { UpdateQuotationStatusDto } from './dto/update-quotation-status.dto.js';
import { QuotationsService } from './quotations.service.js';

@Controller('quotations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QuotationsController {
  constructor(private readonly quotationsService: QuotationsService) {}

  @Get()
  @Roles(Role.OWNER, Role.SALES)
  findAll(@Query() query: GetQuotationsQueryDto) {
    return this.quotationsService.findAll(query);
  }

  @Post()
  @Roles(Role.SALES)
  create(
    @Body() dto: CreateQuotationDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.quotationsService.create(dto, user);
  }

  @Patch(':id/status')
  @Roles(Role.SALES)
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateQuotationStatusDto,
  ) {
    return this.quotationsService.updateStatus(id, dto);
  }
}
