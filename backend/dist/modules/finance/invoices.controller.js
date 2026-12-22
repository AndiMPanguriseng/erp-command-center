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
import { Body, Controller, Get, Post, Query, UseGuards, } from '@nestjs/common';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard, } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreateInvoiceDto } from './dto/create-invoice.dto.js';
import { GetInvoicesQueryDto } from './dto/get-invoices-query.dto.js';
import { FinanceService } from './finance.service.js';
let InvoicesController = class InvoicesController {
    financeService;
    constructor(financeService) {
        this.financeService = financeService;
    }
    create(dto, user) {
        return this.financeService.createInvoice(dto, user);
    }
    findAll(query) {
        return this.financeService.findAllInvoices(query);
    }
};
__decorate([
    Post(),
    Roles(Role.FINANCE),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateInvoiceDto, Object]),
    __metadata("design:returntype", void 0)
], InvoicesController.prototype, "create", null);
__decorate([
    Get(),
    Roles(Role.OWNER, Role.FINANCE),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [GetInvoicesQueryDto]),
    __metadata("design:returntype", void 0)
], InvoicesController.prototype, "findAll", null);
InvoicesController = __decorate([
    Controller('invoices'),
    UseGuards(JwtAuthGuard, RolesGuard),
    __metadata("design:paramtypes", [FinanceService])
], InvoicesController);
export { InvoicesController };
