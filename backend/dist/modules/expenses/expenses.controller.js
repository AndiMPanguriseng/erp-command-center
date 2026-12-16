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
import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards, } from '@nestjs/common';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard, } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreateExpenseDto } from './dto/create-expense.dto.js';
import { GetExpensesQueryDto } from './dto/get-expenses-query.dto.js';
import { RejectExpenseDto } from './dto/reject-expense.dto.js';
import { ExpensesService } from './expenses.service.js';
let ExpensesController = class ExpensesController {
    expensesService;
    constructor(expensesService) {
        this.expensesService = expensesService;
    }
    create(dto, user) {
        return this.expensesService.create(dto, user);
    }
    findAll(query, user) {
        return this.expensesService.findAll(query, user);
    }
    approve(id, user) {
        return this.expensesService.approve(id, user);
    }
    reject(id, dto, user) {
        return this.expensesService.reject(id, dto, user);
    }
};
__decorate([
    Post(),
    Roles(Role.FIELD_STAFF),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateExpenseDto, Object]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "create", null);
__decorate([
    Get(),
    Roles(Role.OWNER, Role.FINANCE, Role.FIELD_STAFF),
    __param(0, Query()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [GetExpensesQueryDto, Object]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "findAll", null);
__decorate([
    Patch(':id/approve'),
    Roles(Role.FINANCE, Role.OWNER),
    __param(0, Param('id')),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "approve", null);
__decorate([
    Patch(':id/reject'),
    Roles(Role.FINANCE, Role.OWNER),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, RejectExpenseDto, Object]),
    __metadata("design:returntype", void 0)
], ExpensesController.prototype, "reject", null);
ExpensesController = __decorate([
    Controller('expenses'),
    UseGuards(JwtAuthGuard, RolesGuard),
    __metadata("design:paramtypes", [ExpensesService])
], ExpensesController);
export { ExpensesController };
//# sourceMappingURL=expenses.controller.js.map