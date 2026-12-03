export const WEATHER_API_ORIGIN = 'https://api.weather.gov';

/**
 * The NWS API links its resources together (points -> forecast, stations, ...).
 * Only follow links that stay on the API itself, so a bad or tampered response
 * can't send the app to some other server.
 */
export function weatherApiUrl(link: unknown): string {
  if (typeof link !== 'string') throw new Error('Missing weather API link');
  const url = new URL(link);
  if (url.origin !== WEATHER_API_ORIGIN) throw new Error(`Unexpected weather API link: ${url.origin}`);
  return url.href;
}
