import { CSSProperties, ReactNode } from 'react';
import { getWeatherCondition } from '../utils/weatherCondition';
import '../styles/WeatherIcon.css';

const icon = (file: string) => `${import.meta.env.BASE_URL}icons/${encodeURIComponent(file)}`;

const SRC = {
  sun: icon('sun.svg'),
  moon: icon('moon.svg'),
  cloud: icon('cloud.svg'),
  drop: icon('rain.svg'),
  flake: icon('snowflake.svg'),
  bolt: icon('lightning.png'),
  haze: icon('haze.png'),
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

function Stars() {
  return (
    <>
      {[[12, 18, 0], [80, 70, 0.8], [22, 76, 1.6], [86, 14, 2.3], [50, 8, 1.1]].map(([x, y, d], i) => (
        <span key={i} className='wx-star' style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
      ))}
    </>
  );
}

interface Props {
  shortForecast?: string,
  isDaytime?: boolean,
}

/**
 * Animated pixel-art weather scene. Size comes from the `--wx-size` CSS variable
 * on any ancestor (default 100px), so it can be set responsively from sx.
 */
export default function WeatherIcon({ shortForecast = '', isDaytime = true }: Props) {
  const condition = getWeatherCondition(shortForecast, isDaytime);
  let scene: ReactNode;

  switch (condition) {
    case 'clear-day':
      scene = <img src={SRC.sun} alt='' className='wx-layer wx-sun-solo' />;
      break;
    case 'clear-night':
      scene = (
        <>
          <Stars />
          <img src={SRC.moon} alt='' className='wx-layer wx-moon-solo' />
        </>
      );
      break;
    case 'partly-day':
      scene = (
        <>
          <img src={SRC.sun} alt='' className='wx-layer wx-sun-peek' />
          <PassingClouds />
        </>
      );
      break;
    case 'partly-night':
      scene = (
        <>
          <Stars />
          <img src={SRC.moon} alt='' className='wx-layer wx-moon-peek' />
          <PassingClouds />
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
          <img src={SRC.cloud} alt='' className='wx-layer wx-fog-cloud' />
          <img src={SRC.haze} alt='' className='wx-layer wx-haze wx-haze-a' />
          <img src={SRC.haze} alt='' className='wx-layer wx-haze wx-haze-b' />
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
