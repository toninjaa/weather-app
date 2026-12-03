export type WeatherCondition =
  | 'clear-day'
  | 'clear-night'
  | 'mostly-clear-day'
  | 'mostly-clear-night'
  | 'partly-day'
  | 'partly-night'
  | 'cloudy'
  | 'rain'
  | 'snow'
  | 'mix'
  | 'storm'
  | 'fog';

const SNOW = /snow|flurr|blizzard/;
const RAIN = /rain|drizzle/;
// "Unknown Precipitation" is a station reading whose sensor can't tell rain from snow
const MIXED = /sleet|freezing (rain|drizzle)|wintry|ice pellets|unknown precip/;
const FOG = /fog|haze|smoke|mist/;
// Words NWS uses when precipitation is only a possibility
const MAYBE = /\b(slight chance|chance|isolated|scattered)\b/;

function hasPrecip(s: string) {
  return SNOW.test(s) || RAIN.test(s) || MIXED.test(s) || /shower/.test(s);
}

/** True if any part of "A then B" calls for precipitation that is likely or certain. */
function hasLikelyPrecip(s: string) {
  return s.split(/\bthen\b/).some(part => hasPrecip(part) && !MAYBE.test(part));
}

/**
 * Maps an NWS shortForecast (e.g. "Slight Chance Rain Showers then Mostly Cloudy")
 * to one icon scene. Likely precipitation wins over sky cover, since it's what
 * people most need to see at a glance; fog wins over precipitation that's only
 * a chance ("Patchy Fog then Slight Chance Rain Showers").
 */
export function getWeatherCondition(shortForecast = '', isDaytime = true): WeatherCondition {
  const s = shortForecast.toLowerCase();

  if (/thunder|t-storm/.test(s)) return 'storm';

  const snow = SNOW.test(s);
  // "Snow Showers" is snow only; "Showers" on its own means rain
  const rain = RAIN.test(s) || (/shower/.test(s) && !snow);
  // "Freezing Fog" is fog, not freezing rain
  const mixed = MIXED.test(s) || (snow && rain);
  const fog = FOG.test(s);

  if (fog && !hasLikelyPrecip(s)) return 'fog';
  if (mixed) return 'mix';
  if (snow) return 'snow';
  if (rain) return 'rain';

  // Partly: sun/moon half hidden. Mostly sunny/clear (or "A Few Clouds", an
  // observation description): sun/moon with a small cloud passing by.
  if (/partly/.test(s)) return isDaytime ? 'partly-day' : 'partly-night';
  if (/mostly sunny|mostly clear|few clouds/.test(s)) return isDaytime ? 'mostly-clear-day' : 'mostly-clear-night';
  if (/cloud|overcast/.test(s)) return 'cloudy';

  return isDaytime ? 'clear-day' : 'clear-night';
}
