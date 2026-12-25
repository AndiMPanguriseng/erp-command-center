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
import { ContractsService } from './contracts.service.js';
import { CreateContractFromQuotationDto } from './dto/create-contract-from-quotation.dto.js';
import { GetContractsQueryDto } from './dto/get-contracts-query.dto.js';
import { RejectContractDto } from './dto/reject-contract.dto.js';
import { ResubmitContractDto } from './dto/resubmit-contract.dto.js';
import { UploadSignedContractDto } from './dto/upload-signed-contract.dto.js';
let ContractsController = class ContractsController {
    contractsService;
    constructor(contractsService) {
        this.contractsService = contractsService;
    }
    createFromQuotation(quotationId, dto, user) {
        return this.contractsService.createFromQuotation(quotationId, dto, user);
    }
    findAll(query, user) {
        return this.contractsService.findAll(query, user);
    }
    approve(id, user) {
        return this.contractsService.approve(id, user);
    }
    reject(id, dto, user) {
        return this.contractsService.reject(id, dto, user);
    }
    resubmit(id, dto, user) {
        return this.contractsService.resubmit(id, dto, user);
    }
    uploadSigned(id, dto, user) {
        return this.contractsService.uploadSigned(id, dto, user);
    }
};
__decorate([
    Post('from-quotation/:quotationId'),
    Roles(Role.SALES),
    __param(0, Param('quotationId', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, CreateContractFromQuotationDto, Object]),
    __metadata("design:returntype", void 0)
], ContractsController.prototype, "createFromQuotation", null);
__decorate([
    Get(),
    Roles(Role.OWNER, Role.SALES),
    __param(0, Query()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [GetContractsQueryDto, Object]),
    __metadata("design:returntype", void 0)
], ContractsController.prototype, "findAll", null);
__decorate([
    Patch(':id/approve'),
    Roles(Role.OWNER),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ContractsController.prototype, "approve", null);
__decorate([
    Patch(':id/reject'),
    Roles(Role.OWNER),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, RejectContractDto, Object]),
    __metadata("design:returntype", void 0)
], ContractsController.prototype, "reject", null);
__decorate([
    Patch(':id/resubmit'),
    Roles(Role.SALES),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ResubmitContractDto, Object]),
    __metadata("design:returntype", void 0)
], ContractsController.prototype, "resubmit", null);
__decorate([
    Patch(':id/upload-signed'),
    Roles(Role.SALES),
    __param(0, Param('id', ParseUUIDPipe)),
    __param(1, Body()),
    __param(2, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UploadSignedContractDto, Object]),
    __metadata("design:returntype", void 0)
], ContractsController.prototype, "uploadSigned", null);
ContractsController = __decorate([
    Controller('contracts'),
    UseGuards(JwtAuthGuard, RolesGuard),
    __metadata("design:paramtypes", [ContractsService])
], ContractsController);
export { ContractsController };
