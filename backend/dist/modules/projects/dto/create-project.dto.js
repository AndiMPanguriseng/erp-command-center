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
import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUUID, Max, Min, } from 'class-validator';
export class CreateProjectDto {
    contractId;
    clientId;
    title;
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
    IsString(),
    IsNotEmpty({ message: 'Judul proyek wajib diisi' }),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "title", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Nilai kontrak harus berupa angka yang valid' }),
    IsPositive({ message: 'Nilai kontrak harus lebih dari 0' }),
    __metadata("design:type", Number)
], CreateProjectDto.prototype, "contractValue", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Estimasi biaya harus berupa angka yang valid' }),
    Min(0, { message: 'Estimasi biaya tidak boleh negatif' }),
    __metadata("design:type", Number)
], CreateProjectDto.prototype, "estimatedCost", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "locationAddress", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateProjectDto.prototype, "province", void 0);
__decorate([
    IsOptional(),
    IsString(),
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
//# sourceMappingURL=create-project.dto.js.map