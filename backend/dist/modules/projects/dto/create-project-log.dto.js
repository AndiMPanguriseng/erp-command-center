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
import { ArrayMaxSize, IsArray, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Max, MaxLength, Min, } from 'class-validator';
import { IsStoragePath } from '../../../common/index.js';
export class CreateProjectLogDto {
    progressPercent;
    notes;
    beforePhotoUrl;
    photoUrl;
    checkedItemIds;
}
__decorate([
    Type(() => Number),
    IsInt({ message: 'Persentase progres harus berupa bilangan bulat' }),
    Min(0, { message: 'Persentase progres minimal 0' }),
    Max(100, { message: 'Persentase progres maksimal 100' }),
    __metadata("design:type", Number)
], CreateProjectLogDto.prototype, "progressPercent", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Catatan progres wajib diisi' }),
    MaxLength(2000, { message: 'Catatan progres maksimal 2000 karakter' }),
    __metadata("design:type", String)
], CreateProjectLogDto.prototype, "notes", void 0);
__decorate([
    IsOptional(),
    IsStoragePath({ folder: 'progress' }),
    __metadata("design:type", String)
], CreateProjectLogDto.prototype, "beforePhotoUrl", void 0);
__decorate([
    IsOptional(),
    IsStoragePath({ folder: 'progress' }),
    __metadata("design:type", String)
], CreateProjectLogDto.prototype, "photoUrl", void 0);
__decorate([
    IsOptional(),
    IsArray({ message: 'Daftar item checklist harus berupa array' }),
    ArrayMaxSize(50, { message: 'Maksimal 50 item checklist' }),
    IsUUID('all', { each: true, message: 'ID item checklist tidak valid' }),
    __metadata("design:type", Array)
], CreateProjectLogDto.prototype, "checkedItemIds", void 0);
