import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // TEMPORARY: route to verify Sentry captures errors.
  // Remove this once Sentry is confirmed working.
  @Get('debug-sentry')
  triggerError() {
    throw new Error('My first Sentry error from weather-backend!');
  }
}
