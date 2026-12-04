/**
 * "Feels like" temperature in °F, using the same rules the National Weather Service does:
 * wind chill when it's cold and breezy, heat index when it's hot (and we know the humidity),
 * otherwise just the air temperature.
 */
export function feelsLikeF(tempF: number, relativeHumidity?: number | null, windMph?: number | null): number {
  if (tempF <= 50 && windMph != null && windMph > 3) {
    return Math.round(windChillF(tempF, windMph));
  }
  if (tempF >= 80 && relativeHumidity != null) {
    return Math.round(heatIndexF(tempF, relativeHumidity));
  }
  return Math.round(tempF);
}

// https://www.weather.gov/media/epz/wxcalc/windChill.pdf
function windChillF(t: number, v: number) {
  const v16 = Math.pow(v, 0.16);
  return 35.74 + 0.6215 * t - 35.75 * v16 + 0.4275 * t * v16;
}

// https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml
function heatIndexF(t: number, rh: number) {
  const simple = 0.5 * (t + 61 + (t - 68) * 1.2 + rh * 0.094);
  if ((simple + t) / 2 < 80) return simple;

  let hi = -42.379 + 2.04901523 * t + 10.14333127 * rh
    - 0.22475541 * t * rh - 0.00683783 * t * t - 0.05481717 * rh * rh
    + 0.00122874 * t * t * rh + 0.00085282 * t * rh * rh - 0.00000199 * t * t * rh * rh;

  if (rh < 13 && t >= 80 && t <= 112) {
    hi -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17);
  } else if (rh > 85 && t >= 80 && t <= 87) {
    hi += ((rh - 85) / 10) * ((87 - t) / 5);
  }
  return hi;
}

/** Forecast wind comes as text ("10 mph", "10 to 15 mph"): take the top of the range. */
export function parseWindMph(windSpeed?: string): number | null {
  const speeds = (windSpeed ?? '').match(/\d+(\.\d+)?/g)?.map(Number) ?? [];
  return speeds.length ? Math.max(...speeds) : null;
}
