import type { CSSProperties } from 'react';

export function HeartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-10 -9 20 18" aria-hidden="true" focusable="false">
      <path d="M0 7C-9 0-6-7 0-3 6-7 9 0 0 7Z" fill="currentColor" />
    </svg>
  );
}

type Vars = CSSProperties & Record<`--${string}`, string>;

/** Fondo animado: corazones que suben y nieve que cae. Puramente decorativo. */
export function Ambient() {
  return (
    <div className="ambient" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={`h${i}`}
          className="float-heart"
          style={
            {
              left: `${(i * 37 + 7) % 100}%`,
              '--size': `${10 + ((i * 5) % 12)}px`,
              '--dur': `${16 + ((i * 7) % 10)}s`,
              '--delay': `${-((i * 3.1) % 18)}s`,
              '--drift': `${i % 2 ? 24 : -24}px`,
            } as Vars
          }
        >
          <HeartIcon />
        </span>
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={`s${i}`}
          className="snow"
          style={
            {
              left: `${(i * 53 + 3) % 100}%`,
              '--size': `${2 + (i % 3)}px`,
              '--dur': `${11 + ((i * 5) % 9)}s`,
              '--delay': `${-((i * 1.7) % 14)}s`,
            } as Vars
          }
        />
      ))}
    </div>
  );
}

/** Estallido de corazones al resolver una casilla. */
export function HeartBurst() {
  const count = 14;
  return (
    <div className="heart-burst" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const distance = 70 + (i % 3) * 22;
        return (
          <span
            key={i}
            style={
              {
                '--dx': `${Math.cos(angle) * distance}px`,
                '--dy': `${Math.sin(angle) * distance - 20}px`,
                '--rot': `${(i % 2 ? 1 : -1) * (15 + i * 4)}deg`,
                '--delay': `${(i % 4) * 40}ms`,
              } as Vars
            }
          >
            <HeartIcon />
          </span>
        );
      })}
    </div>
  );
}
