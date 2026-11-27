import type { OrnamentId } from '../types';

export const ORNAMENT_CYCLE: OrnamentId[] = ['bauble', 'bell', 'candy', 'gift', 'heart', 'snowflake', 'candle', 'star'];

/** Adorno por defecto si la casilla no define uno. */
export const defaultOrnament = (dayNumber: number): OrnamentId =>
  ORNAMENT_CYCLE[(dayNumber - 1) % ORNAMENT_CYCLE.length] as OrnamentId;

/** Dibujo SVG de un adorno centrado en (0,0), de unos 14 px. */
export function Ornament({ id }: { id: OrnamentId }) {
  switch (id) {
    case 'star':
      return <path d="M0-8 2.4-2.6 8-2.2 3.7 1.6 5 7.2 0 4.2-5 7.2-3.7 1.6-8-2.2-2.4-2.6Z" fill="#f5c76a" />;
    case 'bauble':
      return (
        <>
          <rect x="-2" y="-9" width="4" height="3" fill="#e9d9a8" />
          <circle r="6.5" cy="1" fill="#ff5c93" />
          <circle r="1.8" cx="-2.2" cy="-1.5" fill="#ffffff" opacity="0.55" />
        </>
      );
    case 'bell':
      return (
        <>
          <path d="M-6 5Q-5-1-3-5 0-8 3-5 5-1 6 5Z" fill="#f5c76a" />
          <circle cy="6.5" r="1.8" fill="#b88a2a" />
        </>
      );
    case 'candle':
      return (
        <>
          <rect x="-2.5" y="-3" width="5" height="10" rx="1" fill="#f7efdc" />
          <path d="M0-9Q3-5 0-3-3-5 0-9Z" fill="#ffb347" />
        </>
      );
    case 'gift':
      return (
        <>
          <rect x="-6" y="-4" width="12" height="11" rx="1.5" fill="#ff5c93" />
          <rect x="-1" y="-4" width="2" height="11" fill="#f7efdc" />
          <rect x="-6" y="0" width="12" height="2" fill="#f7efdc" />
          <path d="M0-4Q-5-9-5-5 0-4 0-4Q5-9 5-5 0-4 0-4Z" fill="#f7efdc" />
        </>
      );
    case 'heart':
      return <path d="M0 7C-9 0-6-7 0-3 6-7 9 0 0 7Z" fill="#ff7eb3" />;
    case 'snowflake':
      return (
        <g stroke="#f7efdc" strokeWidth="1.6" strokeLinecap="round">
          <path d="M0-7V7M-6-3.5 6 3.5M-6 3.5 6-3.5" />
        </g>
      );
    case 'candy':
      return (
        <>
          <path d="M2-7C-6-8-3 0-3 7" fill="none" stroke="#f7efdc" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M2-7C-6-8-3 0-3 7" fill="none" stroke="#ff5c93" strokeWidth="3.4" strokeDasharray="2 3" />
        </>
      );
  }
}
