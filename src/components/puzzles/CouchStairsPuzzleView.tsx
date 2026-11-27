import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { COUCH_CRATES, COUCH_START, CRATES_START, STAIR_HEIGHT, STAIR_PLAN, STAIR_WIDTH, couchAtHome, couchTip, pivotCouch, shiftCouchCrate, slideCouch, type CouchPose } from '../../lib/couchStairs';

const CELL = 60;
const BOARD_WIDTH = STAIR_WIDTH * CELL;
const BOARD_HEIGHT = STAIR_HEIGHT * CELL;
const initial = { pose: COUCH_START, crates: CRATES_START as readonly number[] };
const moves = [
  { icon: '↑', label: 'Subir', x: 0, y: -1 },
  { icon: '←', label: 'Mover a la izquierda', x: -1, y: 0 },
  { icon: '↓', label: 'Bajar', x: 0, y: 1 },
  { icon: '→', label: 'Mover a la derecha', x: 1, y: 0 },
];
const pos = (x: number, y: number): CSSProperties => ({ left: (x + .5) / STAIR_WIDTH * 100 + '%', top: (y + .5) / STAIR_HEIGHT * 100 + '%' });
const pixel = (value: number) => (value + .5) * CELL;

function Couch({ pose }: { pose: CouchPose }) {
  return (
    <g transform={'translate(' + pixel(pose.x) + ' ' + pixel(pose.y) + ') rotate(' + pose.direction * 90 + ')'}>
      <rect x="-19" y="-19" width="158" height="40" rx="11" fill="#743429" stroke="#4e2925" strokeWidth="4" />
      <rect x="-5" y="-13" width="131" height="25" rx="8" fill="#c06c52" stroke="#71392f" strokeWidth="2.5" />
      <path d="M37-11v21m45-21v21" stroke="#8b493c" strokeWidth="2" />
      <rect x="-19" y="-18" width="18" height="34" rx="6" fill="#da9070" stroke="#71392f" strokeWidth="2" />
      <rect x="121" y="-18" width="18" height="34" rx="6" fill="#da9070" stroke="#71392f" strokeWidth="2" />
      <path d="M-4-16H125" stroke="#e6a587" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function Stairs() {
  return (
    <>
      <defs>
        <pattern id="couch-wall" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="13" height="13" fill="#d8c3ad" /><path d="M0 0v13" stroke="#bba18b" strokeWidth="2" />
        </pattern>
        <pattern id="couch-treads" width="60" height="20" patternUnits="userSpaceOnUse">
          <rect width="60" height="20" fill="#f6e5c8" /><path d="M0 19h60" stroke="#b69371" strokeWidth="2" />
        </pattern>
      </defs>
      <rect width={BOARD_WIDTH} height={BOARD_HEIGHT} fill="url(#couch-wall)" />
      {STAIR_PLAN.flatMap((row, y) => Array.from(row).map((cell, x) => cell === '.' && (
        <rect key={x + ',' + y} x={x * CELL} y={y * CELL} width={CELL} height={CELL}
          fill={y === 1 && x < 3 ? '#a9be93' : (x === 2 && y >= 14) || (x === 12 && y > 7 && y < 11) ? 'url(#couch-treads)' : '#f3ddbd'}
          stroke="#b4987c" strokeWidth="1" />
      )))}
      <path d="M120 1018h60M1 60v60" stroke="#6b6755" strokeWidth="4" />
      <g fill="#63493d" fontSize="27" fontWeight="700">
        <text x="200" y="987">Entrada</text>
        <text x="93" y="47" textAnchor="middle">Salón</text>
        <text x="105" y="640">Primer rellano</text>
        <text x="730" y="625" textAnchor="middle">Segundo rellano</text>
        <text x="430" y="183">Puerta del salón</text>
      </g>
      {COUCH_CRATES.map(({ name, stops }) => <g key={name}>
        <path d={stops.map(({ x, y }, index) => (index ? 'L' : 'M') + pixel(x) + ' ' + pixel(y)).join(' ')}
          fill="none" stroke="#8f7660" strokeWidth="4" strokeDasharray="5 5" />
        {stops.map(({ x, y }) => <circle key={x} cx={pixel(x)} cy={pixel(y)} r="6" fill="#ba9875" />)}
      </g>)}
    </>
  );
}

function Salon() {
  return (
    <svg className="couch-salon" viewBox="0 0 620 360" role="img" aria-label="Salón con el sofá colocado y dos mantas listas para ver una película">
      <rect width="620" height="360" fill="#527064" />
      <path d="M0 239h620v121H0Z" fill="#ab815e" />
      <ellipse cx="310" cy="289" rx="200" ry="50" fill="#e7b881" opacity=".6" />
      <rect x="244" y="38" width="132" height="102" rx="5" fill="#b48c56" />
      <rect x="251" y="45" width="118" height="87" fill="#f4dea0" />
      <path d="M266 110l24-35 22 24 20-14 23 25Z" fill="#a16765" />
      <path d="M110 242v-95m-23 91h47M90 153l7-42h25l9 42Z" fill="#e5bf7d" stroke="#655041" strokeWidth="6" strokeLinejoin="round" />
      <rect x="169" y="195" width="283" height="103" rx="22" fill="#823d34" stroke="#543027" strokeWidth="5" />
      <rect x="182" y="171" width="256" height="89" rx="20" fill="#b9624c" stroke="#703e34" strokeWidth="5" />
      <path d="M308 176v74m-112 6h229" stroke="#793f37" strokeWidth="4" />
      <rect x="163" y="218" width="41" height="73" rx="14" fill="#d48561" stroke="#783f32" strokeWidth="5" />
      <rect x="418" y="218" width="41" height="73" rx="14" fill="#d48561" stroke="#783f32" strokeWidth="5" />
      <path d="M220 228l69 3 7 54-67 1Zm113 5 62-8-7 62-62-4Z" fill="#eac688" stroke="#8e6850" strokeWidth="4" />
      <path d="M230 272h64m38 0h54" stroke="#b49065" strokeWidth="3" strokeDasharray="6 5" />
    </svg>
  );
}

export function CouchStairsPuzzleView({ onSolved }: { onSolved: () => void }) {
  const [history, setHistory] = useState([initial]);
  const [pivot, setPivot] = useState<0 | 1>(0);
  const [preview, setPreview] = useState<CouchPose | null>(null);
  const [hoverTurn, setHoverTurn] = useState<-1 | 1 | null>(null);
  const [turning, setTurning] = useState<{ pose: CouchPose; css: CSSProperties } | null>(null);
  const [notice, setNotice] = useState('');
  const [selectedCrate, setSelectedCrate] = useState<number | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; axis?: 'x' | 'y'; result: CouchPose } | null>(null);
  const { pose, crates } = history[history.length - 1]!;
  const visible = preview ?? pose;
  const won = couchAtHome(pose);
  const locked = turning !== null || won;
  const a = couchTip(visible, 0);
  const b = couchTip(visible, 1);
  const fixed = pivot === 0 ? a : b;
  const free = pivot === 0 ? b : a;

  function save(next: CouchPose) {
    if (next === pose) { setNotice('El sofá no tiene espacio por ese lado.'); return; }
    setHistory([...history, { pose: next, crates }]);
    setSelectedCrate(null);
    setNotice('');
  }

  function turn(direction: -1 | 1) {
    if (locked || drag.current) return;
    const next = pivotCouch(pose, pivot, direction, crates);
    if (!next) { setNotice('La punta libre choca con una pared o una caja.'); return; }
    setTurning({ pose, css: {
      transformOrigin: pixel(fixed.x) + 'px ' + pixel(fixed.y) + 'px',
      '--couch-turn-angle': direction * 90 + 'deg',
    } as CSSProperties });
    setHoverTurn(null);
    save(next);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (locked || drag.current || event.button !== 0) return;
    setSelectedCrate(null);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, result: pose };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.id !== event.pointerId || !board.current) return;
    const measured = board.current.getBoundingClientRect();
    const dx = event.clientX - active.x;
    const dy = event.clientY - active.y;
    if (!active.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
      active.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    active.result = slideCouch(pose, active.axis === 'x' ? Math.round(dx * STAIR_WIDTH / measured.width) : 0,
      active.axis === 'y' ? Math.round(dy * STAIR_HEIGHT / measured.height) : 0, crates);
    setPreview(active.result);
  }

  function cancelDrag() {
    drag.current = null;
    setPreview(null);
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (active?.id !== event.pointerId) return;
    if (active.axis) save(active.result);
    cancelDrag();
  }

  function moveBox(index: number, target: number) {
    if (locked || drag.current) return;
    const next = shiftCouchCrate(pose, crates, index, target);
    if (!next) { setNotice('El sofá bloquea el carril de esa caja.'); return; }
    setHistory([...history, { pose, crates: next }]);
    setNotice('');
  }

  return (
    <div className="couch-game">
      {won && !turning ? (
        <div className="couch-stage couch-stage--home"><Salon /><p>Ahora sí, ¿qué ponemos?</p></div>
      ) : (
        <div className="couch-stage">
          <div className="couch-board" ref={board}>
            <svg viewBox={'0 0 ' + BOARD_WIDTH + ' ' + BOARD_HEIGHT} className="couch-map" aria-hidden="true">
              <Stairs />
              {!preview && !turning && selectedCrate === null && ([-1, 1] as const).map((direction) => {
                if (hoverTurn !== null && hoverTurn !== direction) return null;
                const vx = free.x - fixed.x;
                const vy = free.y - fixed.y;
                const finish = { x: fixed.x - vy * direction, y: fixed.y + vx * direction };
                const path = 'M' + pixel(free.x) + ' ' + pixel(free.y) + 'A120 120 0 0 ' + (direction === 1 ? 1 : 0) + ' ' + pixel(finish.x) + ' ' + pixel(finish.y);
                const valid = pivotCouch(visible, pivot, direction, crates) !== null;
                return <g key={direction} className="couch-arc" data-valid={valid}>
                  <path d={path} /><circle cx={pixel(finish.x)} cy={pixel(finish.y)} r="6" />
                </g>;
              })}
              {turning ? <g className="couch-turn" style={turning.css} onAnimationEnd={() => setTurning(null)}><Couch pose={turning.pose} /></g>
                : <Couch pose={visible} />}
            </svg>
            {!turning && selectedCrate !== null && COUCH_CRATES[selectedCrate]!.stops.map((stop, index) =>
              index !== crates[selectedCrate] && <button key={index} type="button" className="couch-crate-stop"
                data-stop={index} data-valid={!!shiftCouchCrate(pose, crates, selectedCrate, index)} style={pos(stop.x, stop.y)}
                aria-label={'Mover caja a la marca ' + (index + 1)} onClick={() => moveBox(selectedCrate, index)}>{index + 1}</button>
            )}
            {!turning && COUCH_CRATES.map(({ name, stops }, index) => {
              const stop = stops[crates[index]!]!;
              return <button key={name} type="button" className="couch-crate" data-crate={index}
                style={pos(stop.x, stop.y)} aria-label={'Seleccionar caja de ' + name.toLowerCase()}
                aria-pressed={selectedCrate === index} onClick={() => {
                  setSelectedCrate(selectedCrate === index ? null : index); setNotice('');
                }}><span aria-hidden="true">{index + 1}</span></button>;
            })}
            {!turning && ([a, b] as const).map((tip, end) => (
              <button key={end} type="button" className="couch-anchor" style={pos(tip.x, tip.y)}
                aria-label={'Sujetar extremo ' + (end === 0 ? 'A' : 'B')} aria-pressed={pivot === end}
                onClick={() => { setPivot(end === 0 ? 0 : 1); setSelectedCrate(null); setNotice(''); }}>{end === 0 ? 'A' : 'B'}</button>
            ))}
            {!turning && <div className="couch-grip" aria-hidden="true" style={pos((a.x + b.x) / 2, (a.y + b.y) / 2)}
              onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={finishDrag} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}>⠿</div>}
          </div>
          <div className="couch-map-key"><span><i /> Giro posible</span><span><i /> Giro bloqueado</span></div>
          <div className="couch-toolbar">
            <div className="couch-shift" role="group" aria-label="Desplazar el sofá">
              {moves.map(({ icon, label, x, y }) => <button key={label} type="button" className="btn" aria-label={label}
                disabled={locked} onClick={() => { if (!drag.current) save(slideCouch(pose, x, y, crates)); }}>{icon}</button>)}
            </div>
            <div className="couch-pivot" role="group" aria-label="Girar el sofá">
              <span>Fijo: {pivot === 0 ? 'A' : 'B'}</span>
              {([-1, 1] as const).map((direction) => <button key={direction} type="button" className="btn"
                aria-label={direction === -1 ? 'Girar en sentido antihorario' : 'Girar en sentido horario'} disabled={locked}
                onMouseEnter={() => setHoverTurn(direction)} onMouseLeave={() => setHoverTurn(null)}
                onFocus={() => setHoverTurn(direction)} onBlur={() => setHoverTurn(null)}
                onClick={() => turn(direction)}>{direction === -1 ? '↶' : '↷'}</button>)}
            </div>
          </div>
        </div>
      )}

      <div className="late-puzzle-panel couch-controls">
        {won ? (
          <>
            <h3>¡El sofá está en el salón!</h3>
            <p>Ya podemos empezar la noche de peli.</p>
            <button type="button" className="btn btn-primary" disabled={!!turning} onClick={onSolved}>Guardar el recuerdo</button>
          </>
        ) : (
          <>
            <p>Arrastra el sofá desde el centro o usa las flechas. Pulsa A o B para sujetar ese extremo antes de girar.</p>
            <div className="couch-crate-help">
              <h3>Cajas de mudanza</h3>
              <p>Elige una caja y muévela a otra marca de su carril. Busca un sitio donde deje espacio para el giro.</p>
              <div className="couch-crate-options">
                {COUCH_CRATES.map(({ name }, index) => <button key={name} type="button" className="btn"
                  disabled={locked} aria-pressed={selectedCrate === index} onClick={() => {
                    setSelectedCrate(selectedCrate === index ? null : index); setNotice('');
                  }}>{index + 1}. {name}</button>)}
              </div>
            </div>
          </>
        )}
        <p className="late-puzzle-meter"><strong>{history.length - 1}</strong> movimientos</p>
        <p className="late-puzzle-notice" role="status">{notice}</p>
        <div className="late-puzzle-actions">
          <button type="button" className="btn" disabled={history.length === 1 || !!turning} onClick={() => {
            setHistory(history.slice(0, -1)); setSelectedCrate(null); setNotice('');
          }}>Deshacer</button>
          <button type="button" className="btn" disabled={history.length === 1 || !!turning} onClick={() => {
            setHistory([initial]); setPivot(0); setSelectedCrate(null); setNotice('');
          }}>Reiniciar</button>
        </div>
      </div>
    </div>
  );
}
