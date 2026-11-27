import type { CSSProperties } from 'react';
import { DAY_COUNT } from '../config';
import type { OrnamentId } from '../types';
import { Ornament } from './Ornament';

type Point = { x: number; y: number };

/** Punto de una curva cuadrática de Bézier. */
const bezier = (p0: Point, c: Point, p2: Point, t: number): Point => ({
  x: (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * c.x + t ** 2 * p2.x,
  y: (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * c.y + t ** 2 * p2.y,
});

const STRINGS = [
  { p0: { x: 44, y: 58 }, c: { x: 160, y: 98 }, p2: { x: 276, y: 58 }, count: 14 },
  { p0: { x: 72, y: 104 }, c: { x: 160, y: 136 }, p2: { x: 248, y: 104 }, count: 10 },
];

/** Posición de cada casilla (índice = número - 1) en las guirnaldas que cruzan el canal. */
const SLOTS: Point[] = STRINGS.flatMap(({ p0, c, p2, count }) =>
  Array.from({ length: count }, (_, i) => bezier(p0, c, p2, (i + 1) / (count + 1))),
);

const arch = (x: number, y: number, w: number, h: number) => {
  const r = w / 2;
  return `M${x} ${y + h}V${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h}Z`;
};

/** Ventanas de las fachadas; se van encendiendo con el progreso. */
const WINDOWS: [number, number][] = [
  [8, 50], [26, 50], [8, 86], [26, 86], [8, 122], [26, 122],
  [53, 90], [53, 126],
  [284, 50], [302, 50], [284, 86], [302, 86], [284, 122], [302, 122],
  [257, 90], [257, 126],
];

const STARS: [number, number, number][] = [
  [90, 18, 1.2], [118, 40, 0.9], [200, 16, 1.1], [214, 60, 0.8], [140, 70, 0.8], [102, 64, 1],
  [186, 42, 0.9], [250, 14, 1], [78, 34, 0.8],
];

const HEART = 'M0 7C-9 0-6-7 0-3 6-7 9 0 0 7Z';

interface Props {
  /** casillas resueltas con su adorno */
  ornaments: Map<number, OrnamentId>;
}

export function Showcase({ ornaments }: Props) {
  const count = ornaments.size;
  const heartLit = ornaments.has(DAY_COUNT);
  const litWindows = (i: number) => count >= Math.ceil(((i + 1) * DAY_COUNT) / WINDOWS.length);

  return (
    <svg
      className="showcase"
      viewBox="0 0 320 260"
      role="img"
      aria-label={`Canal veneciano al atardecer con ${count} de ${DAY_COUNT} luces encendidas`}
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b1240" />
          <stop offset="0.35" stopColor="#6e2a63" />
          <stop offset="0.55" stopColor="#d9668f" />
          <stop offset="0.66" stopColor="#ffb39a" />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d27596" />
          <stop offset="0.35" stopColor="#7d3a6f" />
          <stop offset="1" stopColor="#2a1436" />
        </linearGradient>
        <radialGradient id="bulb-glow">
          <stop offset="0" stopColor="#ffe3a3" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffb3cf" stopOpacity="0" />
        </radialGradient>
        <filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <mask id="moon-mask">
          <circle cx="232" cy="34" r="11" fill="#fff" />
          <circle cx="237" cy="30" r="10" fill="#000" />
        </mask>
        <clipPath id="frame-clip">
          <rect width="320" height="260" rx="20" />
        </clipPath>
      </defs>

      <g clipPath="url(#frame-clip)">
        <rect width="320" height="260" fill="url(#sky)" />
        {STARS.map(([x, y, r], i) => (
          <circle key={i} className="twinkle" style={{ animationDelay: `${i * 0.37}s` }} cx={x} cy={y} r={r} fill="#fff4ec" />
        ))}
        <circle cx="232" cy="34" r="11" fill="#fff1e0" mask="url(#moon-mask)" />

        {/* corazón del cielo: se ilumina con la casilla 24 */}
        <g transform="translate(160 36) scale(2.2)">
          {heartLit && <path d={HEART} fill="#ff7eb3" filter="url(#soft-glow)" className="heart-glow" />}
          <path
            d={HEART}
            fill={heartLit ? '#ff9cc4' : 'none'}
            stroke={heartLit ? '#fff4ec' : '#f4c2d7'}
            strokeOpacity={heartLit ? 1 : 0.35}
            strokeWidth="0.6"
            strokeDasharray={heartLit ? undefined : '1.4 1.2'}
          />
        </g>

        {/* montañas lejanas */}
        <path d="M40 172 78 140 98 152 128 116 150 138 170 122 196 146 222 126 252 150 280 172Z" fill="#9b4d7c" opacity="0.75" />
        <path d="M122 122 128 116 134 123 130 121 126 124Z M216 131 222 126 228 132 224 130Z" fill="#ffe1ea" opacity="0.8" />
        <path d="M60 176 100 158 140 166 180 150 230 164 270 176Z" fill="#7a3566" opacity="0.85" />

        {/* agua */}
        <rect y="170" width="320" height="90" fill="url(#water)" />
        <g stroke="#ffd2b8" strokeLinecap="round" opacity="0.55">
          <path className="ripple" d="M128 180h64" strokeWidth="1.4" />
          <path className="ripple" style={{ animationDelay: '-1.2s' }} d="M140 188h40" strokeWidth="1.2" />
          <path className="ripple" style={{ animationDelay: '-2.4s' }} d="M118 197h84" strokeWidth="1" />
          <path className="ripple" style={{ animationDelay: '-0.6s' }} d="M90 214h40M190 222h50" strokeWidth="1" />
          <path className="ripple" style={{ animationDelay: '-1.8s' }} d="M60 240h60M200 246h70" strokeWidth="1" />
        </g>

        {/* puente */}
        <path d="M72 178Q160 126 248 178H234Q160 146 86 178Z" fill="#f3cbb4" />
        <path d="M86 178Q160 146 234 178" fill="none" stroke="#c98a86" strokeWidth="1.2" />
        <rect x="148" y="142" width="24" height="11" fill="#f3cbb4" />
        <path d="M145 143 160 133 175 143Z" fill="#d98e8f" />
        <path d="M156 153v-6a4 4 0 0 1 8 0v6Z" fill="#a85f72" />

        {/* fachadas */}
        <rect x="0" y="30" width="46" height="180" fill="#c4577a" />
        <rect x="0" y="26" width="48" height="6" fill="#a8456a" />
        <path d="M12 26V16h6v10M30 26V12h8v14" fill="#8f3b5c" />
        <rect x="44" y="70" width="30" height="140" fill="#e39a6f" />
        <rect x="42" y="66" width="34" height="5" fill="#c7805a" />
        <rect x="274" y="26" width="46" height="184" fill="#d77b95" />
        <rect x="272" y="22" width="48" height="6" fill="#b8607c" />
        <rect x="246" y="66" width="30" height="144" fill="#e8b07a" />
        <rect x="244" y="62" width="34" height="5" fill="#cc935e" />
        <rect x="0" y="196" width="76" height="14" fill="#7e3456" opacity="0.6" />
        <rect x="244" y="196" width="76" height="14" fill="#7e3456" opacity="0.6" />
        {WINDOWS.map(([x, y], i) => {
          const lit = litWindows(i);
          return (
            <g key={i}>
              {lit && <path d={arch(x - 2, y - 2, 14, 20)} fill="#ffd98a" opacity="0.45" filter="url(#soft-glow)" />}
              <path d={arch(x, y, 10, 16)} fill={lit ? '#ffe2a0' : '#4a2442'} className={lit ? 'window-lit' : undefined} />
            </g>
          );
        })}

        {/* palos de amarre */}
        <g>
          <rect x="232" y="176" width="4" height="40" fill="#fff4ec" />
          <path d="M232 182h4v5h-4zM232 193h4v5h-4zM232 204h4v5h-4z" fill="#e0487f" />
          <rect x="84" y="180" width="4" height="34" fill="#fff4ec" />
          <path d="M84 186h4v5h-4zM84 197h4v5h-4z" fill="#e0487f" />
        </g>

        {/* góndola */}
        <g className="gondola">
          <path d="M92 220C112 236 200 238 226 213L231 203 233 205 230 215C206 242 108 240 88 222Z" fill="#1d0f22" />
          <rect x="140" y="222" width="24" height="5" rx="2" fill="#ff8fb8" />
          <g stroke="#1d0f22" strokeWidth="2.4" strokeLinecap="round">
            <path d="M205 217V200" />
            <path d="M200 207 186 236" strokeWidth="1.6" />
          </g>
          <circle cx="205" cy="196" r="3.2" fill="#1d0f22" />
          <rect x="200.5" y="192" width="9" height="1.6" fill="#1d0f22" />
        </g>
      </g>

      {/* guirnaldas con una luz por casilla */}
      {STRINGS.map(({ p0, c, p2 }, i) => (
        <path key={i} d={`M${p0.x} ${p0.y}Q${c.x} ${c.y} ${p2.x} ${p2.y}`} fill="none" stroke="#f6dcc0" strokeWidth="0.9" opacity="0.8" />
      ))}
      {SLOTS.map((s, i) => {
        const n = i + 1;
        const ornament = ornaments.get(n);
        const style = { animationDelay: `${-(i % 7) * 0.45}s` } as CSSProperties;
        return (
          <g key={n} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`}>
            {ornament ? (
              <g className="swing" style={style}>
                <path d="M0 0v5" stroke="#f6dcc0" strokeWidth="0.8" />
                <circle cy="11" r="9" fill="url(#bulb-glow)" className="bulb-glow" />
                <g transform="translate(0 11) scale(0.85)">
                  <g className="ornament-pop">
                    <Ornament id={ornament} />
                  </g>
                </g>
              </g>
            ) : (
              <circle cy="3" r="2" fill="#5a2f55" stroke="#f6dcc0" strokeWidth="0.5" strokeOpacity="0.5" />
            )}
          </g>
        );
      })}

      {/* marco con lazo, como un regalo */}
      <rect x="3" y="3" width="314" height="254" rx="18" fill="none" stroke="#ff8fb8" strokeWidth="5" />
      <rect x="9" y="9" width="302" height="242" rx="13" fill="none" stroke="#fff4ec" strokeWidth="0.8" opacity="0.45" />
      <g transform="translate(160 5)">
        <path d="M-3 0C-14-10-24-2-16 6-12 9-6 5-3 0Z" fill="#ff6fa3" />
        <path d="M3 0C14-10 24-2 16 6 12 9 6 5 3 0Z" fill="#ff6fa3" />
        <path d="M-3 3-9 16-5 15-2 18 0 4ZM3 3 9 16 5 15 2 18 0 4Z" fill="#e0487f" />
        <circle r="4" fill="#ffb3cf" />
      </g>
    </svg>
  );
}
