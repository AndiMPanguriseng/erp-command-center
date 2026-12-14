import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, Roles, RolesGuard } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { GetUsersQueryDto } from './dto/get-users-query.dto.js';
import { UsersService } from './users.service.js';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(Role.OWNER, Role.SALES)
  findAll(@Query() query: GetUsersQueryDto) {
    return this.usersService.findAll(query);
  }
}
