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
import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsUUID, } from 'class-validator';
export class CreateExpenseDto {
    projectId;
    category;
    description;
    amount;
    receiptUrl;
    expenseDate;
}
__decorate([
    IsUUID('all', { message: 'ID proyek tidak valid' }),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "projectId", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Kategori biaya wajib diisi' }),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "category", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Deskripsi biaya wajib diisi' }),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "description", void 0);
__decorate([
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2 }, { message: 'Nominal biaya harus berupa angka yang valid' }),
    IsPositive({ message: 'Nominal biaya harus lebih dari 0' }),
    __metadata("design:type", Number)
], CreateExpenseDto.prototype, "amount", void 0);
__decorate([
    IsOptional(),
    IsString(),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "receiptUrl", void 0);
__decorate([
    IsOptional(),
    IsDateString({}, { message: 'Format tanggal biaya tidak valid' }),
    __metadata("design:type", String)
], CreateExpenseDto.prototype, "expenseDate", void 0);
//# sourceMappingURL=create-expense.dto.js.map