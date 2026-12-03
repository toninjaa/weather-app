export type WeatherCondition =
  | 'clear-day'
  | 'clear-night'
  | 'partly-day'
  | 'partly-night'
  | 'cloudy'
  | 'rain'
  | 'snow'
  | 'mix'
  | 'storm'
  | 'fog';

/**
 * Maps an NWS shortForecast (e.g. "Slight Chance Rain Showers then Mostly Cloudy")
 * to one icon scene. Precipitation wins over sky cover, since it's what people
 * most need to see at a glance.
 */
export function getWeatherCondition(shortForecast = '', isDaytime = true): WeatherCondition {
  const s = shortForecast.toLowerCase();

  if (/thunder|t-storm/.test(s)) return 'storm';

  const snow = /snow|flurr|blizzard/.test(s);
  // "Snow Showers" is snow only; "Showers" on its own means rain
  const rain = /rain|drizzle/.test(s) || (/shower/.test(s) && !snow);
  if (/sleet|freezing|wintry|ice pellets/.test(s) || (snow && rain)) return 'mix';
  if (snow) return 'snow';
  if (rain) return 'rain';

  if (/fog|haze|smoke|mist/.test(s)) return 'fog';
  if (/partly|mostly sunny|mostly clear/.test(s)) return isDaytime ? 'partly-day' : 'partly-night';
  if (/cloud|overcast/.test(s)) return 'cloudy';

  return isDaytime ? 'clear-day' : 'clear-night';
}
