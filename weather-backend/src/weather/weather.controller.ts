import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { WeatherService } from './weather.service';
import type { WeatherRequestDto, WeatherResponse } from './weather.types';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post()
  async getWeather(@Body() body: WeatherRequestDto): Promise<WeatherResponse> {
    const city = body?.city?.trim();
    if (!city) {
      throw new BadRequestException('city is required');
    }
    return this.weatherService.getWeather(city);
  }
}
