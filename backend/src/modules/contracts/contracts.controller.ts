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
import { ContractsService } from './contracts.service.js';
import { CreateContractFromQuotationDto } from './dto/create-contract-from-quotation.dto.js';
import { GetContractsQueryDto } from './dto/get-contracts-query.dto.js';
import { RejectContractDto } from './dto/reject-contract.dto.js';
import { UploadSignedContractDto } from './dto/upload-signed-contract.dto.js';

@Controller('contracts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Post('from-quotation/:quotationId')
  @Roles(Role.SALES)
  createFromQuotation(
    @Param('quotationId') quotationId: string,
    @Body() dto: CreateContractFromQuotationDto,
  ) {
    return this.contractsService.createFromQuotation(quotationId, dto);
  }

  @Get()
  @Roles(Role.OWNER, Role.SALES)
  findAll(@Query() query: GetContractsQueryDto) {
    return this.contractsService.findAll(query);
  }

  @Patch(':id/approve')
  @Roles(Role.OWNER)
  approve(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.contractsService.approve(id, user);
  }

  @Patch(':id/reject')
  @Roles(Role.OWNER)
  reject(@Param('id') id: string, @Body() dto: RejectContractDto) {
    return this.contractsService.reject(id, dto);
  }

  @Patch(':id/upload-signed')
  @Roles(Role.SALES)
  uploadSigned(
    @Param('id') id: string,
    @Body() dto: UploadSignedContractDto,
  ) {
    return this.contractsService.uploadSigned(id, dto);
  }
}
