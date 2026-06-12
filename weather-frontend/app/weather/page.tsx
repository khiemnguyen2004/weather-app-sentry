'use client';

import { useEffect, useState } from 'react';
import * as Sentry from '@sentry/nextjs';
import WeatherBackground from '../components/WeatherBackground';

interface WeatherResult {
  city: string;
  country: string;
  coordinates: { lat: number; lon: number };
  current: {
    temperature: number;
    windSpeed: number;
    weatherCode: number;
  };
}

// Minimal WMO weather code → label mapping.
function weatherLabel(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code >= 1 && code <= 3) return 'Partly cloudy';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 95 && code <= 99) return 'Thunderstorm';
  return '—';
}

export default function WeatherPage() {
  const [city, setCity] = useState('');
  const [result, setResult] = useState<WeatherResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Sentry.addBreadcrumb({
      category: 'ui',
      message: 'Weather page opened',
      level: 'info',
    });
  }, []);

  async function handleSearch() {
    const trimmed = city.trim();
    if (!trimmed) return; // don't fire on empty input

    Sentry.addBreadcrumb({
      category: 'ui.action',
      message: `Search submitted: "${city}"`,
      level: 'info',
    });

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/weather`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city: trimmed }),
      });

      if (!res.ok) {
        const message =
          res.status === 404
            ? 'City not found'
            : 'Something went wrong. Please try again.';
        setError(message);
        // Expected user error — record a breadcrumb but do NOT captureException.
        Sentry.addBreadcrumb({
          category: 'weather',
          message: `Lookup failed: ${message}`,
          level: 'warning',
        });
        return;
      }

      const data: WeatherResult = await res.json();
      setResult(data);
      Sentry.addBreadcrumb({
        category: 'weather',
        message: `Result received for "${city}"`,
        level: 'info',
        data: { temperature: data.current.temperature },
      });
    } catch (err) {
      setError('Could not reach the server. Is the backend running?');
      // Unexpected error (e.g. network failure) — capture it.
      Sentry.captureException(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6">
      <WeatherBackground weatherCode={result?.current?.weatherCode ?? null} />
      <div className="w-full max-w-md rounded-2xl border border-white/20 bg-white/10 p-8 shadow-xl ring-1 ring-white/10 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/20">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Weather Lookup
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Search current weather by city.
        </p>

        <div className="mt-6 flex gap-2">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearch();
            }}
            placeholder="Enter a city..."
            className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50 dark:focus:border-zinc-100 dark:focus:ring-zinc-100"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>

        {loading && (
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
            Loading weather…
          </p>
        )}

        {error && !loading && (
          <p className="mt-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-400">
            {error}
          </p>
        )}

        {result && !loading && (
          <div className="mt-6 rounded-xl bg-zinc-50 p-5 ring-1 ring-zinc-200 dark:bg-zinc-800/50 dark:ring-zinc-700">
            <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
              {result.city}
              {result.country ? `, ${result.country}` : ''}
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {weatherLabel(result.current.weatherCode)}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                  Temperature
                </p>
                <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {result.current.temperature}°C
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                  Wind
                </p>
                <p className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {result.current.windSpeed} km/h
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
