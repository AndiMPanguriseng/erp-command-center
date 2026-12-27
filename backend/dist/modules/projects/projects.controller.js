var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards, } from '@nestjs/common';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard, } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { ApproveSpkDto } from './dto/approve-spk.dto.js';
import { CreateProjectLogDto } from './dto/create-project-log.dto.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { GetProjectsQueryDto } from './dto/get-projects-query.dto.js';
import { RejectSpkDto } from './dto/reject-spk.dto.js';
import { ResubmitSpkDto } from './dto/resubmit-spk.dto.js';
import { ToggleChecklistItemDto } from './dto/toggle-checklist-item.dto.js';
import { ProjectsService } from './projects.service.js';
let ProjectsController = class ProjectsController {
    projectsService;
    constructor(projectsService) {
        this.projectsService = projectsService;
    }
    create(dto, user) {
        return this.projectsService.create(dto, user);
    }
    findAll(query, user) {
        return this.projectsService.findAll(query, user);
    }
    findOne(id, user) {
        return this.projectsService.findOne(id, user);
    }
    approveSpk(id, dto, user) {
        return this.projectsService.approveSpk(id, dto, user);
    }
    rejectSpk(id, dto, user) {
        return this.projectsService.rejectSpk(id, dto, user);
    }
    resubmitSpk(id, dto, user) {
        return this.projectsService.resubmitSpk(id, dto, user);
    }
    toggleChecklistItem(id, itemId, dto, user) {
        return this.projectsService.toggleChecklistItem(id, itemId, dto, user);
    }
    createLog(id, dto, user) {
        return this.projectsService.createLog(id, dto, user);
    }
};
__decorate([
    Post(),
    Roles(Role.OWNER, Role.SALES),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateProjectDto, Object]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "create", null);
__decorate([
    Get(),
    Roles(Role.OWNER, Role.SALES, Role.FIELD_STAFF, Role.FINANCE),
    __param(0, Query()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [GetProjectsQueryDto, Object]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "findAll", null);
__decorate([
    Get(':id'),
    Roles(Role.OWNER, Role.SALES, Role.FIELD_STAFF, Role.FINANCE),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "findOne", null);
__decorate([
    Patch(':id/approve-spk'),
    Roles(Role.OWNER),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ApproveSpkDto, Object]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "approveSpk", null);
__decorate([
    Patch(':id/reject-spk'),
    Roles(Role.OWNER),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, RejectSpkDto, Object]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "rejectSpk", null);
__decorate([
    Patch(':id/resubmit-spk'),
    Roles(Role.SALES),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ResubmitSpkDto, Object]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "resubmitSpk", null);
__decorate([
    Patch(':id/checklist/:itemId'),
    Roles(Role.FIELD_STAFF, Role.OWNER),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Param('itemId', ParseUUIDPipe)),
    __param(2, Body()),
    __param(3, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, ToggleChecklistItemDto, Object]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "toggleChecklistItem", null);
__decorate([
    Post(':id/logs'),
    Roles(Role.FIELD_STAFF),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateProjectLogDto, Object]),
    __metadata("design:returntype", void 0)
], ProjectsController.prototype, "createLog", null);
ProjectsController = __decorate([
    Controller('projects'),
    UseGuards(JwtAuthGuard, RolesGuard),
    __metadata("design:paramtypes", [ProjectsService])
], ProjectsController);
export { ProjectsController };
