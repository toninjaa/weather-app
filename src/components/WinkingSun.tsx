/**
 * The pixel-art sun from public/icons/sun.svg, drawn inline so its parts can move:
 * every so often it slides its sunglasses down its nose, winks, and pushes them back up.
 * Timing lives in WeatherIcon.css (.wx-wink-*); reduced motion keeps the glasses on.
 */

const SUN_RAYS = '#ff7c04';
const SUN_FACE = '#fff404';
const INK = '#0a0a08';
const GLINT = '#ffffff';
const PX = 10;

// 25×25 grid of the sun without its face: o = ray, y = face
const BODY = [
  '............o............',
  '.......o....o....o.......',
  '........o...o...o........',
  '.........oyyyyyo.........',
  '...o....yyyyyyyyy....o...',
  '....o.yyyyyyyyyyyyy.o....',
  '.....oyyyyyyyyyyyyyo.....',
  '.....yyyyyyyyyyyyyyy.....',
  '.o..yyyyyyyyyyyyyyyyy..o.',
  '..o.yyyyyyyyyyyyyyyyy.o..',
  '...oyyyyyyyyyyyyyyyyyo...',
  '...yyyyyyyyyyyyyyyyyyy...',
  'oooyyyyyyyyyyyyyyyyyyyooo',
  '...yyyyyyyyyyyyyyyyyyy...',
  '...oyyyyyyyyyyyyyyyyyo...',
  '..o.yyyyyyyyyyyyyyyyy.o..',
  '.o..yyyyyyyyyyyyyyyyy..o.',
  '.....yyyyyyyyyyyyyyy.....',
  '.....oyyyyyyyyyyyyyo.....',
  '....o.yyyyyyyyyyyyy.o....',
  '...o....yyyyyyyyy....o...',
  '.........oyyyyyo.........',
  '........o...o...o........',
  '.......o....o....o.......',
  '............o............',
];

// Sunglasses as in the original art, starting at row 9
const GLASSES = [
  '......#############......',
  '......#####...#####......',
  '......#####...#####......',
  '......#####...#####......',
];

type Pixel = [x: number, y: number, w?: number, h?: number];

/** One <rect> per horizontal run of the same colour, instead of one per pixel. */
function rows(grid: string[], colours: Record<string, string>, top = 0) {
  const rects: JSX.Element[] = [];
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let end = x;
      while (row[end + 1] === ch) end++;
      if (colours[ch]) {
        rects.push(
          <rect key={`${x},${y}`} x={x * PX} y={(y + top) * PX} width={(end - x + 1) * PX} height={PX} fill={colours[ch]} />,
        );
      }
      x = end + 1;
    }
  });
  return rects;
}

function pixels(list: Pixel[], fill: string) {
  return list.map(([x, y, w = 1, h = 1]) => (
    <rect key={`${x},${y}`} x={x * PX} y={y * PX} width={w * PX} height={h * PX} fill={fill} />
  ));
}

export default function WinkingSun({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox='0 0 250 250'
      shapeRendering='crispEdges'
      xmlns='http://www.w3.org/2000/svg'
      aria-hidden='true'
    >
      {rows(BODY, { o: SUN_RAYS, y: SUN_FACE })}

      {/* Eyes sit behind the lenses, so they only show once the glasses come down */}
      <g className='wx-wink-eye-left'>
        {pixels([[8, 10, 2, 2]], INK)}
        {pixels([[8, 10]], GLINT)}
      </g>
      <g className='wx-wink-eye-right'>
        {pixels([[15, 10, 2, 2]], INK)}
        {pixels([[15, 10]], GLINT)}
      </g>
      {/* The wink: a happy closed eye, ^ */}
      <g className='wx-wink-eye-shut'>
        {pixels([[15, 10, 2, 1], [14, 11], [17, 11]], INK)}
      </g>
      {/* Lopsided grin, a clear pixel row below the lowered glasses (they end on row 16) */}
      <g className='wx-wink-smirk'>
        {pixels([[10, 19, 4, 1], [14, 18]], INK)}
      </g>

      <g className='wx-wink-glasses'>
        {rows(GLASSES, { '#': INK }, 9)}
      </g>
    </svg>
  );
}
