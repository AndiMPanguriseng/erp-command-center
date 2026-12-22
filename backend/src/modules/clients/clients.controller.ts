import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import {
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
  type AuthenticatedUser,
} from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { ClientsService } from './clients.service.js';
import { CreateClientDto } from './dto/create-client.dto.js';
import { GetClientsQueryDto } from './dto/get-clients-query.dto.js';

@Controller('clients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get()
  @Roles(Role.OWNER, Role.SALES, Role.FINANCE)
  findAll(
    @Query() query: GetClientsQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.clientsService.findAll(query, user);
  }

  @Post()
  @Roles(Role.OWNER, Role.SALES)
  create(
    @Body() dto: CreateClientDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.clientsService.create(dto, user);
  }
}
