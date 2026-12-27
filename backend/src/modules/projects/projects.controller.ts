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
import { ApproveSpkDto } from './dto/approve-spk.dto.js';
import { CreateProjectLogDto } from './dto/create-project-log.dto.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { GetProjectsQueryDto } from './dto/get-projects-query.dto.js';
import { RejectSpkDto } from './dto/reject-spk.dto.js';
import { ResubmitSpkDto } from './dto/resubmit-spk.dto.js';
import { ToggleChecklistItemDto } from './dto/toggle-checklist-item.dto.js';
import { ProjectsService } from './projects.service.js';

@Controller('projects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @Roles(Role.OWNER, Role.SALES)
  create(
    @Body() dto: CreateProjectDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.projectsService.create(dto, user);
  }

  @Get()
  @Roles(Role.OWNER, Role.SALES, Role.FIELD_STAFF, Role.FINANCE)
  findAll(
    @Query() query: GetProjectsQueryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.projectsService.findAll(query, user);
  }

  @Get(':id')
  @Roles(Role.OWNER, Role.SALES, Role.FIELD_STAFF, Role.FINANCE)
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.projectsService.findOne(id, user);
  }

  @Patch(':id/approve-spk')
  @Roles(Role.OWNER)
  approveSpk(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApproveSpkDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.projectsService.approveSpk(id, dto, user);
  }

  @Patch(':id/reject-spk')
  @Roles(Role.OWNER)
  rejectSpk(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RejectSpkDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.projectsService.rejectSpk(id, dto, user);
  }

  @Patch(':id/resubmit-spk')
  @Roles(Role.SALES)
  resubmitSpk(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ResubmitSpkDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.projectsService.resubmitSpk(id, dto, user);
  }

  @Patch(':id/checklist/:itemId')
  @Roles(Role.FIELD_STAFF, Role.OWNER)
  toggleChecklistItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: ToggleChecklistItemDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.projectsService.toggleChecklistItem(id, itemId, dto, user);
  }

  @Post(':id/logs')
  @Roles(Role.FIELD_STAFF)
  createLog(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateProjectLogDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.projectsService.createLog(id, dto, user);
  }
}
