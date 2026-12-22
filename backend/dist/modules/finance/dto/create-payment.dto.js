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
import { IsStoragePath, MONEY_MAX } from '../../../common/index.js';
export class CreatePaymentDto {
    invoiceId;
    amountPaid;
    paymentDate;
    method;
    proofUrl;
}
__decorate([
    IsUUID('all', { message: 'ID tagihan tidak valid' }),
    IsNotEmpty({ message: 'Tagihan wajib dipilih' }),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "invoiceId", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Nominal pembayaran harus berupa angka yang valid' }),
    IsPositive({ message: 'Nominal pembayaran harus lebih dari 0' }),
    Max(MONEY_MAX, {
        message: 'Nominal pembayaran melebihi batas yang diizinkan',
    }),
    __metadata("design:type", Number)
], CreatePaymentDto.prototype, "amountPaid", void 0);
__decorate([
    IsOptional(),
    IsDateString({}, { message: 'Format tanggal pembayaran tidak valid' }),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "paymentDate", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Metode pembayaran wajib diisi' }),
    MaxLength(100, { message: 'Metode pembayaran maksimal 100 karakter' }),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "method", void 0);
__decorate([
    IsOptional(),
    IsStoragePath(),
    __metadata("design:type", String)
], CreatePaymentDto.prototype, "proofUrl", void 0);
