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
import { IsDateString, IsIn, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUUID, Max, MaxLength, } from 'class-validator';
import { MONEY_MAX } from '../../../common/index.js';
export class CreateInvoiceDto {
    projectId;
    termLabel;
    taxRate;
    amount;
    dueDate;
}
__decorate([
    IsUUID('all', { message: 'ID proyek tidak valid' }),
    IsNotEmpty({ message: 'Proyek wajib dipilih' }),
    __metadata("design:type", String)
], CreateInvoiceDto.prototype, "projectId", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80, { message: 'Label termin maksimal 80 karakter' }),
    __metadata("design:type", String)
], CreateInvoiceDto.prototype, "termLabel", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsIn([0, 11], { message: 'Tarif PPN harus 0% atau 11%' }),
    __metadata("design:type", Number)
], CreateInvoiceDto.prototype, "taxRate", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Nominal tagihan harus berupa angka yang valid' }),
    IsPositive({ message: 'Nominal tagihan harus lebih dari 0' }),
    Max(MONEY_MAX, { message: 'Nominal tagihan melebihi batas yang diizinkan' }),
    __metadata("design:type", Number)
], CreateInvoiceDto.prototype, "amount", void 0);
__decorate([
    IsDateString({}, { message: 'Format tanggal jatuh tempo tidak valid' }),
    __metadata("design:type", String)
], CreateInvoiceDto.prototype, "dueDate", void 0);
