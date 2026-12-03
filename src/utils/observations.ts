import { weatherApiUrl } from './weatherApi';

export interface Observation {
  temperatureF: number,
  description: string,
  stationName: string,
  observedAt: Date,
}

// Stations report roughly hourly; anything older than this isn't "current"
const MAX_AGE_MS = 2 * 60 * 60 * 1000;
const STATIONS_TO_TRY = 3;

/**
 * Latest measured conditions from the weather stations nearest a forecast point.
 * `stationsUrl` is `properties.observationStations` from the /points response.
 * Tries the nearest few stations in order and returns null if none has a recent
 * temperature. Never throws, so it can't take the forecast down with it.
 */
export async function fetchLatestObservation(stationsUrl?: string): Promise<Observation | null> {
  if (!stationsUrl) return null;

  try {
    const stationsRes = await fetch(`${weatherApiUrl(stationsUrl)}?limit=${STATIONS_TO_TRY}`);
    if (!stationsRes.ok) return null;
    const stations = (await stationsRes.json()).features ?? [];

    for (const station of stations.slice(0, STATIONS_TO_TRY)) {
      const res = await fetch(`${weatherApiUrl(station.id)}/observations/latest`);
      if (!res.ok) continue;

      const p = (await res.json()).properties;
      const celsius = p?.temperature?.value;
      const observedAt = new Date(p?.timestamp);

      if (typeof celsius !== 'number') continue;
      if (isNaN(observedAt.getTime()) || Date.now() - observedAt.getTime() > MAX_AGE_MS) continue;

      return {
        temperatureF: Math.round(celsius * 9 / 5 + 32),
        description: p.textDescription || '',
        stationName: station.properties?.name ?? '',
        observedAt,
      };
    }
  } catch (err) {
    console.warn('Could not load current observations', err);
  }

  return null;
}
