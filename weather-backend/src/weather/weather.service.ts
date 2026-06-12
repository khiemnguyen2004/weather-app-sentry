import { Injectable, NotFoundException } from '@nestjs/common';
import {
  ForecastCurrent,
  GeocodeResult,
  WeatherResponse,
} from './weather.types';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

@Injectable()
export class WeatherService {
  // Two ordered steps: resolve the city to coordinates, then fetch its forecast.
  // Kept as separate private methods so each can later get its own span.
  async getWeather(city: string): Promise<WeatherResponse> {
    const location = await this.geocode(city);
    const current = await this.getForecast(
      location.latitude,
      location.longitude,
    );

    return {
      city: location.name,
      country: location.country,
      coordinates: {
        lat: location.latitude,
        lon: location.longitude,
      },
      current: {
        temperature: current.temperature_2m,
        windSpeed: current.wind_speed_10m,
        weatherCode: current.weather_code,
      },
    };
  }

  private async geocode(city: string): Promise<GeocodeResult> {
    const url = `${GEOCODING_URL}?name=${encodeURIComponent(
      city,
    )}&count=1&language=en&format=json`;

    const response = await fetch(url);
    const data = await response.json();

    const result = data?.results?.[0];
    if (!result) {
      throw new NotFoundException('City not found');
    }

    return {
      name: result.name,
      country: result.country,
      latitude: result.latitude,
      longitude: result.longitude,
    };
  }

  private async getForecast(
    latitude: number,
    longitude: number,
  ): Promise<ForecastCurrent> {
    const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m`;

    const response = await fetch(url);
    const data = await response.json();

    return data.current as ForecastCurrent;
  }
}
