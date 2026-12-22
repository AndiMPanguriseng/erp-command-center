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
import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUUID, Max, MaxLength, } from 'class-validator';
import { MONEY_MAX } from '../../../common/index.js';
export class CreateQuotationDto {
    clientId;
    title;
    scopeOfWork;
    totalAmount;
    validUntil;
}
__decorate([
    IsUUID('all', { message: 'ID klien tidak valid' }),
    __metadata("design:type", String)
], CreateQuotationDto.prototype, "clientId", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Judul penawaran wajib diisi' }),
    MaxLength(200, { message: 'Judul penawaran maksimal 200 karakter' }),
    __metadata("design:type", String)
], CreateQuotationDto.prototype, "title", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Lingkup pekerjaan wajib diisi' }),
    MaxLength(5000, { message: 'Lingkup pekerjaan maksimal 5000 karakter' }),
    __metadata("design:type", String)
], CreateQuotationDto.prototype, "scopeOfWork", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Total nilai penawaran harus berupa angka yang valid' }),
    IsPositive({ message: 'Total nilai penawaran harus lebih dari 0' }),
    Max(MONEY_MAX, {
        message: 'Total nilai penawaran melebihi batas yang diizinkan',
    }),
    __metadata("design:type", Number)
], CreateQuotationDto.prototype, "totalAmount", void 0);
__decorate([
    IsOptional(),
    IsDateString({}, { message: 'Format tanggal berlaku tidak valid' }),
    __metadata("design:type", String)
], CreateQuotationDto.prototype, "validUntil", void 0);
