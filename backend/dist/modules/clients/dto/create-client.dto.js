var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, } from 'class-validator';
import { ClientType } from '../../../generated/prisma/enums.js';
export class CreateClientDto {
    companyName;
    contactPerson;
    phone;
    email;
    address;
    type;
    assignedSalesId;
}
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Nama perusahaan wajib diisi' }),
    MaxLength(200, { message: 'Nama perusahaan maksimal 200 karakter' }),
    __metadata("design:type", String)
], CreateClientDto.prototype, "companyName", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Nama kontak PIC wajib diisi' }),
    MaxLength(150, { message: 'Nama kontak maksimal 150 karakter' }),
    __metadata("design:type", String)
], CreateClientDto.prototype, "contactPerson", void 0);
__decorate([
    IsString(),
    IsNotEmpty({ message: 'Nomor telepon wajib diisi' }),
    MaxLength(30, { message: 'Nomor telepon maksimal 30 karakter' }),
    __metadata("design:type", String)
], CreateClientDto.prototype, "phone", void 0);
__decorate([
    IsOptional(),
    IsEmail({}, { message: 'Format email tidak valid' }),
    MaxLength(254, { message: 'Email maksimal 254 karakter' }),
    __metadata("design:type", String)
], CreateClientDto.prototype, "email", void 0);
__decorate([
    IsOptional(),
    IsString(),
    MaxLength(500, { message: 'Alamat maksimal 500 karakter' }),
    __metadata("design:type", String)
], CreateClientDto.prototype, "address", void 0);
__decorate([
    IsOptional(),
    IsEnum(ClientType, { message: 'Tipe klien tidak valid' }),
    __metadata("design:type", String)
], CreateClientDto.prototype, "type", void 0);
__decorate([
    IsOptional(),
    IsUUID('all', { message: 'ID sales tidak valid' }),
    __metadata("design:type", String)
], CreateClientDto.prototype, "assignedSalesId", void 0);
