// Request body for POST /weather
export interface WeatherRequestDto {
  city: string;
}

// Shape returned to the client by WeatherService.getWeather
export interface WeatherResponse {
  city: string;
  country: string;
  coordinates: {
    lat: number;
    lon: number;
  };
  current: {
    temperature: number;
    windSpeed: number;
    weatherCode: number;
  };
}

// Resolved location from the Open-Meteo Geocoding API
export interface GeocodeResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

// `current` block from the Open-Meteo Forecast API
export interface ForecastCurrent {
  temperature_2m: number;
  wind_speed_10m: number;
  weather_code: number;
}
