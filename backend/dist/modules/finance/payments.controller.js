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
import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard, } from '../../common/index.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { FinanceService } from './finance.service.js';
let PaymentsController = class PaymentsController {
    financeService;
    constructor(financeService) {
        this.financeService = financeService;
    }
    create(dto, user) {
        return this.financeService.createPayment(dto, user);
    }
};
__decorate([
    Post(),
    Roles(Role.FINANCE),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreatePaymentDto, Object]),
    __metadata("design:returntype", void 0)
], PaymentsController.prototype, "create", null);
PaymentsController = __decorate([
    Controller('payments'),
    UseGuards(JwtAuthGuard, RolesGuard),
    __metadata("design:paramtypes", [FinanceService])
], PaymentsController);
export { PaymentsController };
//# sourceMappingURL=payments.controller.js.map