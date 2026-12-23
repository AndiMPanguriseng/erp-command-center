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
import { CreateQuotationDto } from './dto/create-quotation.dto.js';
import { GetQuotationsQueryDto } from './dto/get-quotations-query.dto.js';
import { UpdateQuotationStatusDto } from './dto/update-quotation-status.dto.js';
import { QuotationsService } from './quotations.service.js';
let QuotationsController = class QuotationsController {
    quotationsService;
    constructor(quotationsService) {
        this.quotationsService = quotationsService;
    }
    findAll(query, user) {
        return this.quotationsService.findAll(query, user);
    }
    findOne(id, user) {
        return this.quotationsService.findOne(id, user);
    }
    create(dto, user) {
        return this.quotationsService.create(dto, user);
    }
    updateStatus(id, dto, user) {
        return this.quotationsService.updateStatus(id, dto, user);
    }
};
__decorate([
    Get(),
    Roles(Role.OWNER, Role.SALES),
    __param(0, Query()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [GetQuotationsQueryDto, Object]),
    __metadata("design:returntype", void 0)
], QuotationsController.prototype, "findAll", null);
__decorate([
    Get(':id'),
    Roles(Role.OWNER, Role.SALES),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], QuotationsController.prototype, "findOne", null);
__decorate([
    Post(),
    Roles(Role.SALES),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateQuotationDto, Object]),
    __metadata("design:returntype", void 0)
], QuotationsController.prototype, "create", null);
__decorate([
    Patch(':id/status'),
    Roles(Role.SALES),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateQuotationStatusDto, Object]),
    __metadata("design:returntype", void 0)
], QuotationsController.prototype, "updateStatus", null);
QuotationsController = __decorate([
    Controller('quotations'),
    UseGuards(JwtAuthGuard, RolesGuard),
    __metadata("design:paramtypes", [QuotationsService])
], QuotationsController);
export { QuotationsController };
