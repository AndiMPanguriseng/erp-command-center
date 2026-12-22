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
import { AuthenticatedOnly, CurrentUser, JwtAuthGuard, RolesGuard, } from '../../common/index.js';
import { CreateDownloadUrlsDto } from './dto/create-download-urls.dto.js';
import { CreateUploadTicketDto } from './dto/create-upload-ticket.dto.js';
import { StorageService } from './storage.service.js';
let StorageController = class StorageController {
    storageService;
    constructor(storageService) {
        this.storageService = storageService;
    }
    createUploadTicket(dto, user) {
        return this.storageService.createUploadTicket(dto, user);
    }
    createDownloadUrls(dto, user) {
        return this.storageService.createSignedDownloadUrls(dto, user);
    }
};
__decorate([
    Post('upload-ticket'),
    AuthenticatedOnly(),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateUploadTicketDto, Object]),
    __metadata("design:returntype", void 0)
], StorageController.prototype, "createUploadTicket", null);
__decorate([
    Post('download-urls'),
    AuthenticatedOnly(),
    __param(0, Body()),
    __param(1, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateDownloadUrlsDto, Object]),
    __metadata("design:returntype", void 0)
], StorageController.prototype, "createDownloadUrls", null);
StorageController = __decorate([
    Controller('storage'),
    UseGuards(JwtAuthGuard, RolesGuard),
    __metadata("design:paramtypes", [StorageService])
], StorageController);
export { StorageController };
