import { weatherApiUrl } from './weatherApi';

/**
 * Expected precipitation for one forecast period (a day or night half), in inches.
 * A field is undefined when it isn't known for that period.
 */
export interface PrecipAmounts {
  /** Liquid precipitation (rain, plus the water in any snow or ice) */
  rainIn?: number,
  /** Snowfall; with snowMaxIn it's the low end of a "1 to 3 inches" style range */
  snowIn?: number,
  /** High end of a snowfall range, only set when the amount came from the forecast text */
  snowMaxIn?: number,
  iceIn?: number,
}

/** One layer of the raw grid forecast (`/gridpoints/{office}/{x},{y}`), e.g. quantitativePrecipitation. */
export interface GridSeries {
  uom?: string,
  values: { validTime: string, value: number | null }[],
}

export interface PrecipGrid {
  rain?: GridSeries,
  snow?: GridSeries,
  ice?: GridSeries,
}

interface Period {
  startTime: string,
  endTime: string,
  detailedForecast?: string,
}

// Forecast periods and grid intervals both fall on the hour; this only absorbs rounding
const COVERAGE_SLACK_MS = 60 * 1000;

/**
 * Length of an ISO 8601 duration in ms, e.g. "PT6H", "P1D", "P2DT20H".
 * Years and months have no fixed length (and the NWS doesn't use them), so those give null.
 */
export function parseDurationMs(duration: string): number | null {
  const m = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(duration);
  if (!m || duration === 'P' || duration.endsWith('T')) return null;
  const [, w, d, h, min, s] = m.map((part) => Number(part ?? 0));
  return ((((w * 7 + d) * 24 + h) * 60 + min) * 60 + s) * 1000;
}

/** "2026-12-04T06:00:00+00:00/PT6H" -> start and end in epoch ms */
export function parseValidTime(validTime: string): { start: number, end: number } | null {
  const [startText, durationText] = validTime.split('/');
  const start = Date.parse(startText);
  const duration = durationText ? parseDurationMs(durationText) : null;
  if (isNaN(start) || duration === null || duration <= 0) return null;
  return { start, end: start + duration };
}

const INCHES_PER_UNIT: Record<string, number> = {
  'wmoUnit:mm': 1 / 25.4,
  'wmoUnit:cm': 1 / 2.54,
  'wmoUnit:m': 1 / 0.0254,
  'wmoUnit:in': 1,
};

/**
 * Total of a grid series over [startMs, endMs), in inches. Intervals that straddle
 * the period are prorated by how much of them falls inside it. Returns undefined
 * unless the series covers the whole period (the part before the grid's first
 * interval is ignored: that's the past), so a forecast that runs out halfway
 * through a night doesn't show a misleadingly small total.
 */
export function sumOverPeriod(series: GridSeries | undefined, startMs: number, endMs: number): number | undefined {
  const toInches = series?.uom ? INCHES_PER_UNIT[series.uom] : undefined;
  if (!series || !Array.isArray(series.values) || toInches === undefined || !(endMs > startMs)) return undefined;

  let total = 0;
  let coveredMs = 0;
  let firstStart = Infinity;

  for (const { validTime, value } of series.values) {
    const interval = typeof validTime === 'string' ? parseValidTime(validTime) : null;
    if (!interval) continue;
    firstStart = Math.min(firstStart, interval.start);
    if (typeof value !== 'number' || !isFinite(value)) continue;

    const overlap = Math.min(interval.end, endMs) - Math.max(interval.start, startMs);
    if (overlap <= 0) continue;
    total += value * overlap / (interval.end - interval.start);
    coveredMs += overlap;
  }

  const neededMs = endMs - Math.max(startMs, firstStart);
  if (neededMs <= 0 || coveredMs < neededMs - COVERAGE_SLACK_MS) return undefined;
  return total * toInches;
}

const WORD_NUMBERS: Record<string, number> = { an: 1, one: 1, 'half an': 0.5 };
const inchesWord = (text: string) => WORD_NUMBERS[text.toLowerCase()] ?? Number(text);

/**
 * Snowfall from NWS forecast text, as { min, max } inches. Handles the phrasings
 * the NWS uses, e.g. "New snow accumulation of 1 to 3 inches possible.",
 * "...of around 2 inches...", "...of around an inch...", "...of less than half an inch...".
 * "Little or no snow accumulation" and anything unrecognized give null.
 */
export function parseSnowFromText(text: string | undefined): { min: number, max: number } | null {
  if (!text) return null;
  const phrase = /snow(?: and sleet)? accumulation of (?:(\d+) to (\d+) inches|around (\d+|an|one) inch(?:es)?|less than (\d+|one|half an|an) inch(?:es)?)/i.exec(text);
  if (!phrase) return null;
  const [, from, to, around, lessThan] = phrase;
  if (from && to) return { min: Number(from), max: Number(to) };
  if (around) return { min: inchesWord(around), max: inchesWord(around) };
  return { min: 0, max: inchesWord(lessThan) };
}

/** Expected rain, snow and ice for one forecast period: from the grid, with the text as a snow fallback. */
export function periodAmounts(period: Period, grid: PrecipGrid | null | undefined): PrecipAmounts {
  const start = Date.parse(period.startTime);
  const end = Date.parse(period.endTime);
  const amounts: PrecipAmounts = {};

  if (grid && !isNaN(start) && !isNaN(end)) {
    amounts.rainIn = sumOverPeriod(grid.rain, start, end);
    amounts.snowIn = sumOverPeriod(grid.snow, start, end);
    amounts.iceIn = sumOverPeriod(grid.ice, start, end);
  }

  if (amounts.snowIn === undefined) {
    const snow = parseSnowFromText(period.detailedForecast);
    if (snow) {
      amounts.snowIn = snow.min;
      amounts.snowMaxIn = snow.max;
    }
  }

  return amounts;
}

/** Formatting for the day cards. Each returns null when there's nothing worth showing. */
export function formatRain(inches: number | undefined): string | null {
  if (inches === undefined || inches < 0.005) return null; // the grid reports to 0.01 in; less is prorating dust
  return inches < 0.05 ? '< 0.1 in' : `${inches.toFixed(1)} in`;
}

const toHalf = (inches: number) => Math.round(inches * 2) / 2;

export function formatSnow(minIn: number | undefined, maxIn?: number): string | null {
  if (minIn === undefined) return null;
  if (maxIn !== undefined && maxIn > minIn) {
    // From the forecast text: "less than one inch", "1 to 3 inches"
    return minIn === 0 ? `< ${maxIn} in` : `${minIn}–${maxIn} in`;
  }
  if (minIn < 0.1) return null; // a dusting isn't an accumulation
  return minIn < 0.25 ? '< 0.5 in' : `${toHalf(minIn)} in`;
}

export function formatIce(inches: number | undefined): string | null {
  if (inches === undefined || inches < 0.005) return null;
  // Even a little ice matters, so keep hundredths
  return `${Math.round(inches * 100) / 100} in`;
}

/**
 * The rain, snow and ice layers of the raw grid forecast at `gridDataUrl`
 * (`properties.forecastGridData` from the /points response). Never throws, and
 * gives up after `timeoutMs`, so a slow or broken grid can't break the forecast.
 */
export async function fetchPrecipGrid(gridDataUrl: unknown, timeoutMs = 10_000): Promise<PrecipGrid | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(weatherApiUrl(gridDataUrl), { signal: controller.signal });
    if (!res.ok) return null;
    const p = (await res.json())?.properties;
    if (!p) return null;
    return { rain: p.quantitativePrecipitation, snow: p.snowfallAmount, ice: p.iceAccumulation };
  } catch (err) {
    console.warn('Could not load precipitation amounts', err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
