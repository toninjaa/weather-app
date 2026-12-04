import { HourlyByDate, HourWeather } from '../types/Weather';
import { weatherApiUrl } from './weatherApi';

// NWS times are local to the forecast point, e.g. "2026-12-03T21:00:00-05:00"
const LOCAL_TIME = /^(\d{4}-\d{2}-\d{2})T(\d{2})/;

/** Calendar date at the forecast location (YYYY-MM-DD), whatever the viewer's time zone. */
export function localDate(isoTime: string): string {
  return LOCAL_TIME.exec(isoTime)?.[1] ?? '';
}

/** "3 PM" in the forecast location's own time. */
export function formatHour(isoTime: string): string {
  const hour = Number(LOCAL_TIME.exec(isoTime)?.[2] ?? NaN);
  if (isNaN(hour)) return '';
  return `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;
}

/**
 * The hourly forecast (`properties.forecastHourly` from the /points response),
 * grouped by local calendar date. Resolves to an empty object on any failure,
 * so the daily forecast never depends on it.
 */
export async function fetchHourlyForecast(hourlyUrl?: string): Promise<HourlyByDate> {
  const byDate: HourlyByDate = {};
  if (!hourlyUrl) return byDate;

  try {
    const res = await fetch(weatherApiUrl(hourlyUrl));
    if (!res.ok) return byDate;
    const periods = (await res.json()).properties?.periods ?? [];

    for (const p of periods) {
      const date = localDate(p?.startTime ?? '');
      if (!date || typeof p.temperature !== 'number') continue;

      const precip = p.probabilityOfPrecipitation?.value;
      const hour: HourWeather = {
        startTime: p.startTime,
        isDaytime: !!p.isDaytime,
        temperature: p.temperature,
        shortForecast: p.shortForecast ?? '',
        precip: typeof precip === 'number' ? precip : null,
      };
      (byDate[date] ??= []).push(hour);
    }
  } catch (err) {
    console.warn('Could not load the hourly forecast', err);
  }

  return byDate;
}
