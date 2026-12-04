import { CSSProperties, ReactNode } from 'react';
import { getWeatherCondition } from '../utils/weatherCondition';
import WinkingSun from './WinkingSun';
import '../styles/WeatherIcon.css';

const icon = (file: string) => `${import.meta.env.BASE_URL}icons/${encodeURIComponent(file)}`;

const SRC = {
  sun: icon('sun.svg'),
  moon: icon('moon.svg'),
  cloud: icon('cloud.svg'),
  drop: icon('rain.svg'),
  flake: icon('snowflake.svg'),
  bolt: icon('lightning.png'),
};

// Deterministic pseudo-random so particles don't jump around between renders
function rand(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type Vars = CSSProperties & Record<`--${string}`, string | number>;

function particleVars(i: number, seed: number, minDur: number, maxDur: number): Vars {
  const dur = minDur + rand(seed + i * 3) * (maxDur - minDur);
  return {
    left: `${4 + rand(seed + i * 7) * 92}%`,
    '--dur': `${dur.toFixed(2)}s`,
    // Negative delay: every particle is already mid-fall on first paint
    '--delay': `${(-rand(seed + i * 11) * dur).toFixed(2)}s`,
    '--p': rand(seed + i * 13).toFixed(2),
  };
}

function Drops({ count, seed = 1 }: { count: number, seed?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <img
          key={i}
          src={SRC.drop}
          alt=''
          className='wx-fall wx-drop'
          style={{ ...particleVars(i, seed, 0.9, 1.5), '--scale': (0.75 + rand(seed + i * 5) * 0.5).toFixed(2) } as Vars}
        />
      ))}
    </>
  );
}

function Flakes({ count, seed = 2 }: { count: number, seed?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className='wx-fall wx-flake'
          style={{ ...particleVars(i, seed, 3.5, 6.5), '--scale': (0.6 + rand(seed + i * 5) * 0.7).toFixed(2) } as Vars}
        >
          <img
            src={SRC.flake}
            alt=''
            style={{ animationDelay: `${(-rand(seed + i * 17) * 2).toFixed(2)}s` }}
          />
        </span>
      ))}
    </>
  );
}

function OverheadClouds({ dark = false }: { dark?: boolean }) {
  return (
    <>
      <img src={SRC.cloud} alt='' className={`wx-layer wx-cloud-back${dark ? ' wx-dark' : ''}`} />
      <img src={SRC.cloud} alt='' className={`wx-layer wx-cloud-over${dark ? ' wx-dark' : ''}`} />
    </>
  );
}

function PassingClouds() {
  return (
    <>
      <img src={SRC.cloud} alt='' className='wx-layer wx-pass wx-pass-a' />
      <img src={SRC.cloud} alt='' className='wx-layer wx-pass wx-pass-b' />
    </>
  );
}

// [top %, width %, left %, drift seconds, delay seconds, opacity]
const FOG_BANKS = [
  [20, 60, 8, 7, -2, 0.7],
  [34, 80, 12, 9, -6, 0.9],
  [48, 66, 2, 8, -3, 0.85],
  [62, 82, 10, 10, -7, 0.95],
  [76, 58, 24, 7.5, -1, 0.8],
];

/** Pale pixel bands drifting side to side, thinning and thickening. */
function FogBanks() {
  return (
    <>
      {FOG_BANKS.map(([top, width, left, dur, delay, opacity], i) => (
        <span
          key={i}
          className='wx-fog-band'
          style={{
            top: `${top}%`,
            width: `${width}%`,
            left: `${left}%`,
            '--dur': `${dur}s`,
            '--delay': `${delay}s`,
            '--o': opacity,
            // Alternate which end the pixel step sits on, so bands don't look stamped
            '--step-left': i % 2 ? '45%' : '14%',
          } as Vars}
        />
      ))}
    </>
  );
}

// [left %, top %, twinkle delay s, size as a fraction of the scene]
const STARS = [
  [8, 12, 0, 0.13],
  [78, 66, 0.8, 0.1],
  [16, 72, 1.6, 0.09],
  [80, 8, 2.3, 0.12], // top right: skipped when the moon sits there
  [46, 2, 1.1, 0.08],
];

const TOP_RIGHT_STAR = 3;

function Stars({ moonTopRight = false }: { moonTopRight?: boolean }) {
  const stars = moonTopRight ? STARS.filter((_, i) => i !== TOP_RIGHT_STAR) : STARS;
  return (
    <>
      {stars.map(([x, y, d, size], i) => (
        <span
          key={i}
          className='wx-star'
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s`, '--star': size } as Vars}
        />
      ))}
    </>
  );
}

interface Props {
  shortForecast?: string,
  isDaytime?: boolean,
  /** On sunny scenes, the sun now and then lowers its sunglasses and winks. */
  wink?: boolean,
}

/**
 * Animated pixel-art weather scene. Size comes from the `--wx-size` CSS variable
 * on any ancestor (default 100px), so it can be set responsively from sx.
 */
export default function WeatherIcon({ shortForecast = '', isDaytime = true, wink = false }: Props) {
  const condition = getWeatherCondition(shortForecast, isDaytime);
  let scene: ReactNode;

  switch (condition) {
    case 'clear-day':
      scene = wink
        ? <WinkingSun className='wx-layer wx-sun-solo' />
        : <img src={SRC.sun} alt='' className='wx-layer wx-sun-solo' />;
      break;
    case 'clear-night':
      scene = (
        <>
          <Stars />
          <img src={SRC.moon} alt='' className='wx-layer wx-moon-solo' />
        </>
      );
      break;
    case 'mostly-clear-day':
      scene = (
        <>
          {wink
            ? <WinkingSun className='wx-layer wx-sun-mostly' />
            : <img src={SRC.sun} alt='' className='wx-layer wx-sun-mostly' />}
          <img src={SRC.cloud} alt='' className='wx-layer wx-pass wx-pass-small' />
        </>
      );
      break;
    case 'mostly-clear-night':
      scene = (
        <>
          <Stars />
          <img src={SRC.moon} alt='' className='wx-layer wx-moon-mostly' />
          <img src={SRC.cloud} alt='' className='wx-layer wx-pass wx-pass-small' />
        </>
      );
      break;
    case 'partly-day':
      scene = (
        <>
          <img src={SRC.sun} alt='' className='wx-layer wx-sun-behind' />
          <img src={SRC.cloud} alt='' className='wx-layer wx-cloud-front' />
        </>
      );
      break;
    case 'partly-night':
      scene = (
        <>
          <Stars moonTopRight />
          <img src={SRC.moon} alt='' className='wx-layer wx-moon-behind' />
          <img src={SRC.cloud} alt='' className='wx-layer wx-cloud-front' />
        </>
      );
      break;
    case 'cloudy':
      scene = <PassingClouds />;
      break;
    case 'rain':
      scene = (
        <>
          <Drops count={14} />
          <OverheadClouds />
        </>
      );
      break;
    case 'snow':
      scene = (
        <>
          <Flakes count={12} />
          <OverheadClouds />
        </>
      );
      break;
    case 'mix':
      scene = (
        <>
          <Drops count={8} seed={3} />
          <Flakes count={7} seed={4} />
          <OverheadClouds />
        </>
      );
      break;
    case 'storm':
      scene = (
        <>
          <Drops count={12} seed={5} />
          <img src={SRC.bolt} alt='' className='wx-layer wx-bolt' />
          <OverheadClouds dark />
        </>
      );
      break;
    case 'fog':
      scene = (
        <>
          <img src={isDaytime ? SRC.sun : SRC.moon} alt='' className={`wx-layer ${isDaytime ? 'wx-fog-sun' : 'wx-fog-moon'}`} />
          <FogBanks />
        </>
      );
      break;
  }

  return (
    <div className={`wx wx-${condition}`} role='img' aria-label={shortForecast || condition}>
      {scene}
    </div>
  );
}
