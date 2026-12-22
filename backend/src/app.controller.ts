import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
import { AuthenticatedOnly } from './common/index.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @AuthenticatedOnly()
  getHello(): string {
    return this.appService.getHello();
  }
}
