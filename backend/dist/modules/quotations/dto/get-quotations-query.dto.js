var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, } from 'class-validator';
import { LIST_PAGE_SIZE_MAX } from '../../../common/index.js';
import { QuotationStatus } from '../../../generated/prisma/enums.js';
export class GetQuotationsQueryDto {
    status;
    clientId;
    search;
    page;
    limit;
}
__decorate([
    IsOptional(),
    IsEnum(QuotationStatus, { message: 'Status penawaran tidak valid' }),
    __metadata("design:type", String)
], GetQuotationsQueryDto.prototype, "status", void 0);
__decorate([
    IsOptional(),
    IsUUID('all', { message: 'ID klien tidak valid' }),
    __metadata("design:type", String)
], GetQuotationsQueryDto.prototype, "clientId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(100, { message: 'Kata kunci pencarian maksimal 100 karakter' }),
    __metadata("design:type", String)
], GetQuotationsQueryDto.prototype, "search", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt({ message: 'Halaman harus berupa bilangan bulat' }),
    Min(1, { message: 'Halaman minimal 1' }),
    __metadata("design:type", Number)
], GetQuotationsQueryDto.prototype, "page", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsInt({ message: 'Limit harus berupa bilangan bulat' }),
    Min(1, { message: 'Limit minimal 1' }),
    Max(LIST_PAGE_SIZE_MAX, {
        message: `Limit maksimal ${LIST_PAGE_SIZE_MAX}`,
    }),
    __metadata("design:type", Number)
], GetQuotationsQueryDto.prototype, "limit", void 0);
