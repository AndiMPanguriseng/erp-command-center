import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, Roles, RolesGuard } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { DashboardService } from './dashboard.service.js';
import { GetMapQueryDto } from './dto/get-map-query.dto.js';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @Roles(Role.OWNER, Role.FINANCE)
  getSummary() {
    return this.dashboardService.getSummary();
  }

  @Get('map')
  @Roles(Role.OWNER)
  getMap(@Query() query: GetMapQueryDto) {
    return this.dashboardService.getMap(query);
  }
}
