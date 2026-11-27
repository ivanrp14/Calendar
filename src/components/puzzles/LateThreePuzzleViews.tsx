import { useId, useState } from 'react';
import {
  CINEMA_COLUMNS, CINEMA_EXIT_ROW, CINEMA_ROWS, CUP_CAPACITY, ENVELOPES, LETTERS, LETTER_COLUMNS, LETTER_ROWS,
  START_MILKSHAKE, cinemaObstructed, cinemaSeatsFit, envelopeMatches, letterIsUpright, milkshakeShared, moveLetterMark, pourMilkshake, readEnvelope, type Milkshake,
} from '../../lib/lateThree';

const vessels = [
  { name: 'Jarra', outline: 'M26 31h70l-8 116H36Z', top: 32, bottom: 147 },
  { name: 'Vaso grande', outline: 'M30 55h64l-8 92H38Z', top: 55, bottom: 147 },
  { name: 'Vaso pequeño', outline: 'M37 82h50l-7 65H44Z', top: 82, bottom: 147 },
];

export function PistachioPuzzleView({ onSolved }: { onSolved: () => void }) {
  const [history, setHistory] = useState<Milkshake[]>([START_MILKSHAKE]);
  const [source, setSource] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const uid = useId();
  const levels = history[history.length - 1]!;
  const won = milkshakeShared(levels);

  function select(index: number) {
    if (source === index) {
      setSource(null);
      setNotice('');
      return;
    }
    if (source === null) {
      if (levels[index] === 0) { setNotice('Ese recipiente está vacío. Elige uno que tenga batido.'); return; }
      setSource(index);
      setNotice('Elige dónde verter el batido ' + (index === 0 ? 'de la jarra' : 'del vaso seleccionado') + '.');
      return;
    }
    const next = pourMilkshake(levels, source, index);
    if (next === levels) { setNotice('Ese recipiente está lleno. Elige otro destino.'); return; }
    setHistory([...history, next]);
    setSource(null);
    setNotice('');
  }

  function reset() {
    setHistory([START_MILKSHAKE]); setSource(null); setNotice('');
  }

  return (
    <div className="pistachio-game">
      <div className="pistachio-counter">
        <div className="pistachio-vessels" role="group" aria-label="Recipientes para verter el batido">
          {vessels.map(({ name, outline, top, bottom }, index) => {
            const volume = levels[index]!;
            const capacity = CUP_CAPACITY[index]!;
            const fluid = bottom - (bottom - top) * volume / capacity;
            const clip = uid + '-glass-' + index;
            const status = volume === 0 ? 'vacío' : volume === capacity ? 'lleno' : 'contiene batido';
            return <button type="button" key={name} className="pistachio-vessel" data-vessel={index}
              aria-pressed={source === index} aria-label={name + ', capacidad ' + capacity + ', ' + status} disabled={won} onClick={() => select(index)}>
              <svg viewBox="0 0 132 161" aria-hidden="true">
                <defs><clipPath id={clip}><path d={outline} /></clipPath></defs>
                {index === 0 && <path d="M94 48h15q13 0 12 15l-2 22q-1 16-28 16" fill="none" stroke="#718e80" strokeWidth="7" />}
                <path d={outline} fill="#e5efe2" />
                <g clipPath={'url(#' + clip + ')'}>
                  <rect className="pistachio-liquid" x="24" y={fluid} width="78" height={bottom - top} fill="#a1bd67" />
                  <path d="M42 39l8 98m10-94 3 75" stroke="#fffde7" strokeWidth="3" strokeLinecap="round" opacity=".65" />
                </g>
                <path d={outline} fill="none" stroke="#617e73" strokeWidth="3.5" strokeLinejoin="round" />
              </svg>
              <strong>{name}</strong><span>Capacidad: {capacity}</span>
            </button>;
          })}
        </div>
      </div>
      <div className="late-puzzle-panel">
        <p>Elige de dónde verter y luego adónde. Cada vertido solo se detiene cuando se llena el destino o se vacía el origen.</p>
        <p className="late-puzzle-meter"><strong>{history.length - 1}</strong> vertidos</p>
        <p className="late-puzzle-notice" role="status">{won ? '¡Dos raciones iguales!' : notice}</p>
        <div className="late-puzzle-actions">
          {won && <button type="button" className="btn btn-primary" onClick={onSolved}>Servir los batidos</button>}
          <button type="button" className="btn" disabled={history.length === 1} onClick={() => {
            setHistory(history.slice(0, -1)); setSource(null); setNotice('');
          }}>Deshacer</button>
          <button type="button" className="btn" disabled={history.length === 1 && source === null} onClick={reset}>Reiniciar</button>
        </div>
      </div>
    </div>
  );
}

export function CinemaPuzzleView({ onSolved }: { onSolved: () => void }) {
  const [seats, setSeats] = useState<string[]>([]);
  const [notice, setNotice] = useState('');

  function toggle(seat: string) {
    setSeats((previous) => previous.includes(seat) ? previous.filter((entry) => entry !== seat) : [...previous.slice(-1), seat]);
    setNotice('');
  }

  return (
    <div className="cinema-game">
      <div className="cinema-floor">
        <div className="cinema-front"><div className="cinema-screen">Pantalla</div><span className="cinema-pillar">Columna</span></div>
        <div className="cinema-seats" aria-label="Plano de butacas">
          {CINEMA_ROWS.map((row) => (
            <div key={row} className="cinema-row">
              <span className="cinema-row-name" aria-hidden="true">{row}</span>
              {CINEMA_COLUMNS.map((column) => {
                const seat = row + column;
                const obstructed = cinemaObstructed(seat);
                return <button type="button" key={seat} className="cinema-seat" data-seat={seat}
                  data-block={obstructed} data-section={column > 4 ? 'right' : 'left'} aria-pressed={seats.includes(seat)}
                  aria-label={'Butaca ' + seat + ', ' + (obstructed ? 'vista tapada por la columna' : 'vista libre')} onClick={() => toggle(seat)}>
                  {column}<span aria-hidden="true">{obstructed ? ' ◼' : ''}</span>
                </button>;
              })}
              {row === CINEMA_EXIT_ROW && <span className="cinema-exit">Salida →</span>}
            </div>
          ))}
        </div>
        <div className="cinema-projector">Proyector</div>
        <p className="cinema-legend">◼ La columna tapa parte de la pantalla desde estas butacas.</p>
      </div>
      <div className="late-puzzle-panel cinema-tickets">
        <h3>Lo que recordamos</h3>
        <ul>
          <li>Nos sentamos juntos, en la misma fila, sin pasillo entre nosotros.</li>
          <li>Uno se sentó junto al pasillo central. La salida quedaba a nuestra derecha, sin tener que cruzar ese pasillo.</li>
          <li>Estábamos en la mitad de atrás. La luz de salida quedaba a la altura de nuestra fila o por delante.</li>
          <li>La columna tapaba parte de la pantalla desde una sola de nuestras butacas.</li>
        </ul>
        <p className="late-puzzle-meter" aria-live="polite">Entradas: <strong>{seats.length ? [...seats].sort().join(' y ') : '—'}</strong></p>
        <div className="late-puzzle-actions">
          <button type="button" className="btn btn-primary" disabled={seats.length !== 2} onClick={() => {
            if (cinemaSeatsFit(seats)) onSolved();
            else setNotice('Esa pareja de butacas no encaja con todas las pistas.');
          }}>Comprobar entradas</button>
          <button type="button" className="btn" disabled={seats.length === 0} onClick={() => { setSeats([]); setNotice(''); }}>Limpiar</button>
        </div>
        <p className="late-puzzle-notice" role="status">{notice}</p>
      </div>
    </div>
  );
}

const CELL_WIDTH = 92;
const CELL_HEIGHT = 63;
const center = (x: number, y: number) => [46 + CELL_WIDTH * x, 35 + CELL_HEIGHT * y] as const;
const windowFrame = (x: number, y: number) => {
  const [cx, cy] = center(x, y);
  return { x: cx - 36, y: cy - 14, width: 72, height: 28 };
};

export function WindowLetterPuzzleView({ onSolved }: { onSolved: () => void }) {
  const [letter, setLetter] = useState(0);
  const [envelope, setEnvelope] = useState(0);
  const [dx, setDx] = useState(0);
  const [dy, setDy] = useState(0);
  const [turned, setTurned] = useState(false);
  const [inspect, setInspect] = useState(false);
  const [notice, setNotice] = useState('');
  const template = ENVELOPES[envelope]!;
  const windowLabels = readEnvelope(letter, envelope, dx, dy, turned);
  const windowHoles = template.windows.map(([x, y]) => {
    const w = windowFrame(x, y);
    return 'M' + w.x + ' ' + w.y + 'h' + w.width + 'v' + w.height + 'h-' + w.width + 'Z';
  }).join(' ');
  const width = CELL_WIDTH * LETTER_COLUMNS;
  const height = CELL_HEIGHT * LETTER_ROWS + 7;
  const selectedLetter = LETTERS[letter]!;

  function resetPosition() {
    setDx(0); setDy(0); setTurned(false); setNotice('');
  }

  return (
    <div className="window-letter-game">
      <div className="window-letter-desk">
        <svg className="window-letter-scene" viewBox={'-12 -14 ' + (width + 24) + ' ' + (height + 28)} role="img"
          aria-label={inspect ? 'Vista del folio completo' : 'Sobre con dos ventanas'}>
          <rect width={width} height={height} rx="14" fill="#604639" />
          <svg width={width} height={height} overflow="hidden">
            <rect x={inspect ? 0 : dx * CELL_WIDTH} y={inspect ? 0 : dy * CELL_HEIGHT} width={width} height={height} rx="7" fill="#fff0ce" />
            {selectedLetter.marks.map(({ label, at }) => {
              const [x, y] = center(...moveLetterMark(at, inspect ? 0 : dx, inspect ? 0 : dy, turned));
              return <g key={label} transform={'translate(' + x + ' ' + y + ') rotate(' + (letterIsUpright(letter, turned) ? 0 : 180) + ')'}>
                <rect x="-32" y="-12" width="64" height="24" rx="4" fill="#f2debb" stroke="#ba9271" />
                <text x="0" y="5" textAnchor="middle" fill="#50342f" fontSize="16" fontWeight="700">{label}</text>
              </g>;
            })}
          </svg>
          {!inspect && <>
            <path d={'M0 0H' + width + 'V' + height + 'H0Z ' + windowHoles} fill={template.color} fillRule="evenodd" />
            <path d={'M1 2l' + width / 2 + ' 103L' + (width - 1) + ' 2M1 ' + (height - 2) + 'l97-70m' + (width - 195) + ' 0 97 70'}
              stroke="#3e3029" opacity=".25" strokeWidth="2" fill="none" />
            {template.windows.map(([x, y], index) => <rect key={index} {...windowFrame(x, y)} fill="none" stroke="#4f4034" strokeWidth="2" />)}
          </>}
        </svg>
        <p className="window-letter-readout" aria-live="polite">
          {inspect ? 'Folio fuera del sobre' : 'Ventanas: ' + windowLabels.map((label) =>
            label ? label + (letterIsUpright(letter, turned) ? '' : ' (boca abajo)') : '—').join(' · ')}
        </p>
      </div>

      <div className="late-puzzle-panel window-letter-controls">
        <p>Elige un sobre y un folio. Deslízalo o gíralo hasta que se lean «Iván» y «Paula», en ese orden y del derecho.</p>
        <div className="window-letter-options">
          <label>Sobre<select value={envelope} onChange={(event) => { setEnvelope(Number(event.target.value)); setNotice(''); }}>
            {ENVELOPES.map(({ label }, index) => <option key={label} value={index}>{label}</option>)}
          </select></label>
          <label>Folio<select value={letter} onChange={(event) => { setLetter(Number(event.target.value)); resetPosition(); }}>
            {LETTERS.map(({ label }, index) => <option key={label} value={index}>{label}</option>)}
          </select></label>
        </div>
        <div className="window-letter-tools">
          <button type="button" className="btn" aria-pressed={inspect} onClick={() => { setInspect(!inspect); setNotice(''); }}>
            {inspect ? 'Meter en el sobre' : 'Ver folio entero'}
          </button>
          <button type="button" className="btn" onClick={() => { setTurned(!turned); setNotice(''); }}>Girar 180°</button>
        </div>
        <div className="window-letter-arrows" role="group" aria-label="Desplazar el folio">
          {([
            ['←', 'Izquierda', dx - 1, dy], ['↑', 'Arriba', dx, dy - 1],
            ['↓', 'Abajo', dx, dy + 1], ['→', 'Derecha', dx + 1, dy],
          ] as const).map(([icon, label, x, y]) => (
            <button type="button" className="btn" key={label} aria-label={'Mover folio hacia ' + label.toLowerCase()}
              disabled={inspect || Math.abs(x) > 1 || Math.abs(y) > 1} onClick={() => { setDx(x); setDy(y); setNotice(''); }}>{icon}</button>
          ))}
        </div>
        <button type="button" className="btn btn-primary" disabled={inspect} onClick={() => {
          if (envelopeMatches(letter, envelope, dx, dy, turned)) onSolved();
          else setNotice('Las dos ventanas todavía no muestran los nombres del derecho.');
        }}>Comprobar el sobre</button>
        <p className="late-puzzle-notice" role="status">{notice}</p>
      </div>
    </div>
  );
}
