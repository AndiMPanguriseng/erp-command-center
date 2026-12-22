import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  AuthenticatedOnly,
  CurrentUser,
  JwtAuthGuard,
  RolesGuard,
  type AuthenticatedUser,
} from '../../common/index.js';
import { CreateDownloadUrlsDto } from './dto/create-download-urls.dto.js';
import { CreateUploadTicketDto } from './dto/create-upload-ticket.dto.js';
import { StorageService } from './storage.service.js';

@Controller('storage')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload-ticket')
  @AuthenticatedOnly()
  createUploadTicket(
    @Body() dto: CreateUploadTicketDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.storageService.createUploadTicket(dto, user);
  }

  @Post('download-urls')
  @AuthenticatedOnly()
  createDownloadUrls(
    @Body() dto: CreateDownloadUrlsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.storageService.createSignedDownloadUrls(dto, user);
  }
}
