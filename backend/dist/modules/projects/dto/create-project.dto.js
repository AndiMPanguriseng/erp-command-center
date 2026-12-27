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
import { ArrayMaxSize, IsArray, IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUUID, Max, MaxLength, Min, ValidateNested, } from 'class-validator';
import { MONEY_MAX } from '../../../common/index.js';
import { ServiceType } from '../../../generated/prisma/enums.js';
export class ProjectChecklistItemInputDto {
    unitTag;
    label;
}
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(80, { message: 'Tag unit maksimal 80 karakter' }),
    __metadata("design:type", String)
], ProjectChecklistItemInputDto.prototype, "unitTag", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Item checklist teknis wajib diisi' }),
    MaxLength(200, { message: 'Item checklist maksimal 200 karakter' }),
    __metadata("design:type", String)
], ProjectChecklistItemInputDto.prototype, "label", void 0);
export class CreateProjectDto {
    contractId;
    clientId;
    fieldLeadId;
    serviceType;
    title;
    unitSummary;
    checklistItems;
    contractValue;
    estimatedCost;
    locationAddress;
    province;
    city;
    latitude;
    longitude;
    startDate;
    deadline;
}
__decorate([
    IsOptional(),
    IsUUID('all', { message: 'ID kontrak tidak valid' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "contractId", void 0);
__decorate([
    IsOptional(),
    IsUUID('all', { message: 'ID klien tidak valid' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "clientId", void 0);
__decorate([
    IsOptional(),
    IsUUID('all', { message: 'ID PIC lapangan tidak valid' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "fieldLeadId", void 0);
__decorate([
    IsOptional(),
    IsEnum(ServiceType, {
        message: 'Tipe layanan harus INSTALLATION atau PREVENTIVE_MAINTENANCE',
    }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "serviceType", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Judul proyek wajib diisi' }),
    MaxLength(200, { message: 'Judul proyek maksimal 200 karakter' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(300, { message: 'Ringkasan unit maksimal 300 karakter' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "unitSummary", void 0);
__decorate([
    IsOptional(),
    IsArray({ message: 'Checklist teknis harus berupa array' }),
    ArrayMaxSize(50, { message: 'Maksimal 50 item checklist per SPK' }),
    ValidateNested({ each: true }),
    Type(() => ProjectChecklistItemInputDto),
    __metadata("design:type", Array)
], CreateProjectDto.prototype, "checklistItems", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Nilai kontrak harus berupa angka yang valid' }),
    IsPositive({ message: 'Nilai kontrak harus lebih dari 0' }),
    Max(MONEY_MAX, { message: 'Nilai kontrak melebihi batas yang diizinkan' }),
    __metadata("design:type", Number)
], CreateProjectDto.prototype, "contractValue", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Estimasi biaya harus berupa angka yang valid' }),
    Min(0, { message: 'Estimasi biaya tidak boleh negatif' }),
    Max(MONEY_MAX, { message: 'Estimasi biaya melebihi batas yang diizinkan' }),
    __metadata("design:type", Number)
], CreateProjectDto.prototype, "estimatedCost", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(500, { message: 'Alamat lokasi maksimal 500 karakter' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "locationAddress", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(100, { message: 'Provinsi maksimal 100 karakter' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "province", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(100, { message: 'Kota maksimal 100 karakter' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "city", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({}, { message: 'Latitude harus berupa angka' }),
    Min(-90, { message: 'Latitude minimal -90' }),
    Max(90, { message: 'Latitude maksimal 90' }),
    __metadata("design:type", Number)
], CreateProjectDto.prototype, "latitude", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({}, { message: 'Longitude harus berupa angka' }),
    Min(-180, { message: 'Longitude minimal -180' }),
    Max(180, { message: 'Longitude maksimal 180' }),
    __metadata("design:type", Number)
], CreateProjectDto.prototype, "longitude", void 0);
__decorate([
    IsOptional(),
    IsDateString({}, { message: 'Format tanggal mulai tidak valid' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "startDate", void 0);
__decorate([
    IsOptional(),
    IsDateString({}, { message: 'Format deadline tidak valid' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "deadline", void 0);
