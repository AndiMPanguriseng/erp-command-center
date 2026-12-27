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
import { ArrayMaxSize, IsArray, IsDateString, IsEnum, IsIn, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUUID, Max, MaxLength, Min, ValidateIf, ValidateNested, } from 'class-validator';
import { MONEY_MAX } from '../../../common/index.js';
import { RabItemCategory, ServiceType } from '../../../generated/prisma/enums.js';
export class CreateQuotationItemDto {
    category;
    description;
    quantity;
    unit;
    unitPrice;
}
__decorate([
    IsEnum(RabItemCategory, {
        message: 'Kategori item RAB harus JASA atau MATERIAL',
    }),
    __metadata("design:type", String)
], CreateQuotationItemDto.prototype, "category", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Deskripsi item RAB wajib diisi' }),
    MaxLength(300, { message: 'Deskripsi item RAB maksimal 300 karakter' }),
    __metadata("design:type", String)
], CreateQuotationItemDto.prototype, "description", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Kuantitas item harus berupa angka yang valid' }),
    IsPositive({ message: 'Kuantitas item harus lebih dari 0' }),
    Max(1_000_000, { message: 'Kuantitas item terlalu besar' }),
    __metadata("design:type", Number)
], CreateQuotationItemDto.prototype, "quantity", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Satuan item wajib diisi' }),
    MaxLength(30, { message: 'Satuan item maksimal 30 karakter' }),
    __metadata("design:type", String)
], CreateQuotationItemDto.prototype, "unit", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Harga satuan harus berupa angka yang valid' }),
    Min(0, { message: 'Harga satuan tidak boleh negatif' }),
    Max(MONEY_MAX, { message: 'Harga satuan melebihi batas yang diizinkan' }),
    __metadata("design:type", Number)
], CreateQuotationItemDto.prototype, "unitPrice", void 0);
export class CreateQuotationDto {
    clientId;
    serviceType;
    title;
    scopeOfWork;
    taxRate;
    items;
    totalAmount;
    validUntil;
}
__decorate([
    IsUUID('all', { message: 'ID klien tidak valid' }),
    __metadata("design:type", String)
], CreateQuotationDto.prototype, "clientId", void 0);
__decorate([
    IsOptional(),
    IsEnum(ServiceType, {
        message: 'Tipe layanan harus INSTALLATION atau PREVENTIVE_MAINTENANCE',
    }),
    __metadata("design:type", String)
], CreateQuotationDto.prototype, "serviceType", void 0);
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
    IsOptional(),
    Type(() => Number),
    IsIn([0, 11], { message: 'Tarif PPN harus 0% atau 11%' }),
    __metadata("design:type", Number)
], CreateQuotationDto.prototype, "taxRate", void 0);
__decorate([
    IsOptional(),
    IsArray({ message: 'Daftar item RAB harus berupa array' }),
    ArrayMaxSize(100, { message: 'Maksimal 100 item RAB per penawaran' }),
    ValidateNested({ each: true }),
    Type(() => CreateQuotationItemDto),
    __metadata("design:type", Array)
], CreateQuotationDto.prototype, "items", void 0);
__decorate([
    ValidateIf((o) => !o.items || o.items.length === 0),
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
