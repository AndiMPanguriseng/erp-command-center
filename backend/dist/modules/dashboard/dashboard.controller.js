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
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, Roles, RolesGuard } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { DashboardService } from './dashboard.service.js';
import { GetMapQueryDto } from './dto/get-map-query.dto.js';
let DashboardController = class DashboardController {
    dashboardService;
    constructor(dashboardService) {
        this.dashboardService = dashboardService;
    }
    getSummary() {
        return this.dashboardService.getSummary();
    }
    getMap(query) {
        return this.dashboardService.getMap(query);
    }
};
__decorate([
    Get('summary'),
    Roles(Role.OWNER, Role.FINANCE),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getSummary", null);
__decorate([
    Get('map'),
    Roles(Role.OWNER),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [GetMapQueryDto]),
    __metadata("design:returntype", void 0)
], DashboardController.prototype, "getMap", null);
DashboardController = __decorate([
    Controller('dashboard'),
    UseGuards(JwtAuthGuard, RolesGuard),
    __metadata("design:paramtypes", [DashboardService])
], DashboardController);
export { DashboardController };
//# sourceMappingURL=dashboard.controller.js.map