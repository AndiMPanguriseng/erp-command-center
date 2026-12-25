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
import { IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength, } from 'class-validator';
import { MONEY_MAX } from '../../../common/index.js';
export class ResubmitContractDto {
    termsAndCond;
    totalValue;
}
__decorate([
    IsOptional(),
    IsString({ message: 'Syarat dan ketentuan harus berupa teks' }),
    MinLength(5, { message: 'Syarat dan ketentuan minimal 5 karakter' }),
    MaxLength(5000, {
        message: 'Syarat dan ketentuan maksimal 5000 karakter',
    }),
    __metadata("design:type", String)
], ResubmitContractDto.prototype, "termsAndCond", void 0);
__decorate([
    IsOptional(),
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Nilai kontrak harus berupa angka yang valid' }),
    Min(1, { message: 'Nilai kontrak minimal 1' }),
    Max(MONEY_MAX, { message: 'Nilai kontrak melebihi batas yang diizinkan' }),
    __metadata("design:type", Number)
], ResubmitContractDto.prototype, "totalValue", void 0);
