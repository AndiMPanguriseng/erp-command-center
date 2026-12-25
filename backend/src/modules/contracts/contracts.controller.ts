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
import { ContractsService } from './contracts.service.js';
import { CreateContractFromQuotationDto } from './dto/create-contract-from-quotation.dto.js';
import { GetContractsQueryDto } from './dto/get-contracts-query.dto.js';
import { RejectContractDto } from './dto/reject-contract.dto.js';
import { ResubmitContractDto } from './dto/resubmit-contract.dto.js';
import { UploadSignedContractDto } from './dto/upload-signed-contract.dto.js';

@Controller('contracts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Post('from-quotation/:quotationId')
  @Roles(Role.SALES)
  createFromQuotation(
    @Param('quotationId', ParseUUIDPipe) quotationId: string,
    @Body() dto: CreateContractFromQuotationDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.contractsService.createFromQuotation(quotationId, dto, user);
  }

  @Get()
  @Roles(Role.OWNER, Role.SALES)
  findAll(
    @Query() query: GetContractsQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.contractsService.findAll(query, user);
  }

  @Patch(':id/approve')
  @Roles(Role.OWNER)
  approve(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.contractsService.approve(id, user);
  }

  @Patch(':id/reject')
  @Roles(Role.OWNER)
  reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectContractDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.contractsService.reject(id, dto, user);
  }

  @Patch(':id/resubmit')
  @Roles(Role.SALES)
  resubmit(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ResubmitContractDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.contractsService.resubmit(id, dto, user);
  }

  @Patch(':id/upload-signed')
  @Roles(Role.SALES)
  uploadSigned(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UploadSignedContractDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.contractsService.uploadSigned(id, dto, user);
  }
}
