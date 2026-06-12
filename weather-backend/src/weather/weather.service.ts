import { Injectable, NotFoundException } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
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
    // Parent span; child spans started inside nest automatically.
    return Sentry.startSpan(
      { name: 'weather.lookup', op: 'function', attributes: { city } },
      async () => {
        const geo = await Sentry.startSpan(
          { name: 'geocode_city', op: 'http.client', attributes: { city } },
          async (span) => {
            const result = await this.geocode(city);
            span.setAttribute('lat', result.latitude);
            span.setAttribute('lon', result.longitude);
            span.setAttribute('resolved_name', result.name);
            return result;
          },
        );

        const forecast = await Sentry.startSpan(
          {
            name: 'fetch_forecast',
            op: 'http.client',
            attributes: { lat: geo.latitude, lon: geo.longitude },
          },
          async (span) => {
            const result = await this.getForecast(
              geo.latitude,
              geo.longitude,
            );
            span.setAttribute('temperature', result.temperature_2m);
            return result;
          },
        );

        return {
          city: geo.name,
          country: geo.country,
          coordinates: {
            lat: geo.latitude,
            lon: geo.longitude,
          },
          current: {
            temperature: forecast.temperature_2m,
            windSpeed: forecast.wind_speed_10m,
            weatherCode: forecast.weather_code,
          },
        };
      },
    );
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
