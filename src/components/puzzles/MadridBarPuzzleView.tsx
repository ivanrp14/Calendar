import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { BAR_PIECES, BAR_SIZE, EXIT_ROW, INITIAL_BAR, OPTIMAL_MOVES, WAITER, barCell, barStep, delivered, legalDestinations, slideAxis, type Axis } from '../../lib/madridBar';

type BarPiece = typeof BAR_PIECES[number];
type Drag = { index: number; pointerId: number; x: number; y: number; width: number; height: number; axis: Axis | null; destination: number };

const directions = { x: ['la izquierda', 'la derecha'], y: ['arriba', 'abajo'] };
const arrows = { x: ['←', '→'], y: ['↑', '↓'] };
const keys = { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['y', -1], ArrowDown: ['y', 1] } as const;
const percent = (cells: number) => cells * 100 / BAR_SIZE + '%';

function PieceArt({ piece }: { piece: BarPiece }) {
  const length = piece.size * 100;
  return (
    <svg className="madrid-piece-art" data-axis={piece.axis} style={{ '--piece-cells': piece.size } as CSSProperties}
      viewBox={'0 0 ' + length + ' 100'} aria-hidden="true">
      {(piece.kind === 'chairs' || piece.kind === 'guests') && (
        <rect x="8" y="13" width={length - 16} height="72" rx="25"
          fill={piece.kind === 'chairs' ? '#9e7048' : '#876574'} fillOpacity=".25" stroke="#674b45" strokeOpacity=".54"
          strokeWidth="2" />
      )}
      {piece.kind === 'table' && <>
        <rect x="7" y="7" width={length - 14} height="86" rx="13" fill="#63392d" />
        <rect x="11" y="8" width={length - 22} height="75" rx="11" fill="#b7794e" stroke="#724635" strokeWidth="3" />
        <path d={'M23 22H' + (length - 23) + 'M23 69H' + (length - 23)} stroke="#e6aa76" strokeWidth="3" opacity=".75" />
        {[50, length - 50].map((x) => <g key={x} transform={'translate(' + x + ' 47)'}>
          <circle r="20" fill="#8c4b36" opacity=".55" /><circle cy="-3" r="17" fill="#f8ebc7" />
          <circle cy="-3" r="11" fill="#d8b888" /><circle cy="-3" r="5" fill="#a95137" />
        </g>)}
      </>}
      {piece.kind === 'chairs' && [50, length - 50].map((x) => <g key={x} transform={'translate(' + x + ' 49)'}>
        <rect x="-32" y="-30" width="64" height="69" rx="16" fill="#55433d" />
        <rect x="-27" y="-28" width="54" height="58" rx="15" fill="#d3aa69" stroke="#795838" strokeWidth="3" />
        <rect x="-21" y="-19" width="42" height="41" rx="10" fill="#efcc83" />
        <path d="M-27 21Q0 37 27 21" fill="none" stroke="#795838" strokeWidth="8" strokeLinecap="round" />
      </g>)}
      {piece.kind === 'guests' && [50, length - 50].map((x, i) => <g key={x} transform={'translate(' + x + ' 49)'}>
        <ellipse rx="33" ry="33" fill="#55433d" />
        <ellipse cy="-4" rx="31" ry="29" fill={i === 0 ? '#b86761' : '#788aad'} />
        <path d="M-24 9Q0 29 24 9" fill="none" stroke="#f4cbab" strokeWidth="3" opacity=".72" />
        <circle cy="-7" r="18" fill={i === 0 ? '#5c3e37' : '#a76d4d'} stroke="#49362e" strokeWidth="3" />
        <path d="M-9-12Q0-22 9-12" fill="none" stroke="#ddaa82" strokeWidth="3" strokeLinecap="round" />
      </g>)}
      {piece.kind === 'waiter' && <>
        <rect x="7" y="7" width="186" height="86" rx="21" fill="#28453d" />
        <rect x="11" y="10" width="178" height="75" rx="17" fill="#47917a" stroke="#2c584b" strokeWidth="3" />
        <path d="M27 25L47 39H60L79 25L82 68H26Z" fill="#f9edce" />
        <path d="M44 45L54 49L65 45V60L54 55L44 60Z" fill="#924b4a" />
        <circle cx="54" cy="25" r="14" fill="#dcaa81" stroke="#724837" strokeWidth="3" />
        <ellipse cx="128" cy="51" rx="41" ry="27" fill="#e5ede0" stroke="#2c584b" strokeWidth="4" />
        <path d="M103 41C108 32 120 33 128 36C139 31 151 34 155 43C160 52 150 65 141 67C133 70 130 63 123 64C111 68 96 61 98 52Z"
          fill="#653328" stroke="#4a2b23" strokeWidth="3" />
        <path d="M104 40C112 33 120 38 128 38C139 32 151 36 153 44C155 52 147 59 139 61C131 64 129 58 122 60C109 63 101 56 102 49Z"
          fill="#b2624a" stroke="#8c4937" strokeWidth="2" />
        <path d="M107 46l9 9m3-14 13 15m0-16 12 12" fill="none" stroke="#633629" strokeWidth="3" strokeLinecap="round" />
        <path d="M149 45c2 5-1 9-7 12" fill="none" stroke="#ecbd91" strokeWidth="3" strokeLinecap="round" />
        <path d="M108 65q-9 1-10-6m9 7q-6 3-11 1" fill="none" stroke="#658363" strokeWidth="3" strokeLinecap="round" />
        <path d="M168 48h11m-5-5 5 5-5 5" fill="none" stroke="#e5efdb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </>}
    </svg>
  );
}

export function MadridBarPuzzleView({ onSolved }: { onSolved: () => void }) {
  const [history, setHistory] = useState<readonly (readonly number[])[]>([INITIAL_BAR]);
  const [selected, setSelected] = useState<number | null>(null);
  const [preview, setPreview] = useState<{ index: number; position: number } | null>(null);
  const drag = useRef<Drag | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const positions = history[history.length - 1]!;
  const moves = history.length - 1;
  const won = delivered(positions);
  const destinations = selected === null || won ? [] : legalDestinations(positions, selected);

  function move(index: number, position: number) {
    setHistory((previous) => {
      const current = previous[previous.length - 1]!;
      if (delivered(current) || !legalDestinations(current, index).includes(position)) return previous;
      return [...previous, current.map((value, piece) => piece === index ? position : value)];
    });
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (event.button !== 0 || won || !board.current) return;
    const piece = BAR_PIECES[index]!;
    const bounds = board.current.getBoundingClientRect();
    drag.current = { index, pointerId: event.pointerId, x: event.clientX, y: event.clientY,
      width: bounds.width / BAR_SIZE, height: bounds.height / BAR_SIZE,
      axis: piece.kind === 'table' ? null : piece.axis, destination: positions[index]! };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setSelected(index);
  }

  function previewDrag(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId || active.width <= 0 || active.height <= 0) return;
    const dx = event.clientX - active.x;
    const dy = event.clientY - active.y;
    if (!active.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      active.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    const axis = active.axis;
    const position = positions[active.index]!;
    const delta = Math.round(axis === 'x' ? dx / active.width : dy / active.height) * barStep(axis);
    const stops = [position, ...legalDestinations(positions, active.index).filter((end) => slideAxis(position, end) === axis)];
    active.destination = Math.min(Math.max(position + delta, Math.min(...stops)), Math.max(...stops));
    setPreview({ index: active.index, position: active.destination });
  }

  function cancelDrag() {
    drag.current = null;
    setPreview(null);
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    move(active.index, active.destination);
    cancelDrag();
  }

  return (
    <div className="madrid-game">
      <div className="madrid-stage">
        <div className="madrid-wall" aria-hidden="true"><span>BAR</span><span>El Carnal</span></div>
        <div className="madrid-floor">
          <div className="madrid-board" aria-label="Plano del bar, seis filas y seis columnas" ref={board}>
            <div className="madrid-aisle" aria-hidden="true" style={{ top: percent(EXIT_ROW) }} />
            {selected !== null && destinations.map((destination) => {
              const piece = BAR_PIECES[selected]!;
              const start = positions[selected]!;
              const axis = slideAxis(start, destination);
              const difference = (destination - start) / barStep(axis);
              const forward = difference > 0 ? 1 : 0;
              const offset = forward && piece.axis === axis ? (piece.size - 1) * barStep(axis) : 0;
              const cell = barCell(destination + offset);
              const direction = directions[axis][forward];
              return <button key={destination} type="button" className="madrid-destination"
                style={{ left: percent(cell.column), top: percent(cell.row) }}
                aria-label={'Mover ' + piece.label + ' ' + Math.abs(difference) + (Math.abs(difference) === 1 ? ' casilla ' : ' casillas ') + 'hacia ' + direction}
                onClick={() => move(selected, destination)}><span aria-hidden="true">{arrows[axis][forward]}</span></button>;
            })}
            {BAR_PIECES.map((piece, index) => {
              const position = preview?.index === index ? preview.position : positions[index]!;
              const cell = barCell(position);
              return (
                <button key={piece.label} className="madrid-piece" type="button" data-piece={index}
                  data-selected={selected === index} data-preview={preview?.index === index} data-served={index === WAITER && won}
                  aria-pressed={selected === index}
                  aria-label={piece.label + ', ' + (piece.kind === 'table' ? 'movimiento en ambos ejes' : piece.axis === 'x' ? 'horizontal' : 'vertical') +
                    ', fila ' + (cell.row + 1) + ', columna ' + (cell.column + 1)}
                  disabled={won}
                  style={{ left: percent(cell.column), top: percent(cell.row),
                    width: percent(piece.axis === 'x' ? piece.size : 1), height: percent(piece.axis === 'y' ? piece.size : 1) }}
                  onClick={() => setSelected(index)} onPointerDown={(event) => startDrag(event, index)}
                  onPointerMove={previewDrag} onPointerUp={finishDrag} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
                  onKeyDown={(event) => {
                    const key = keys[event.key as keyof typeof keys];
                    if (!key) return;
                    const [axis, direction] = key;
                    if (piece.kind !== 'table' && axis !== piece.axis) return;
                    event.preventDefault();
                    setSelected(index);
                    const start = positions[index]!;
                    const stops = legalDestinations(positions, index).filter((end) => slideAxis(start, end) === axis && (end - start) * direction > 0);
                    if (stops.length) move(index, event.shiftKey ? stops[stops.length - 1]! : stops[0]!);
                  }}>
                  <PieceArt piece={piece} />
                </button>
              );
            })}
          </div>
          <div className="madrid-exit" aria-label="Salida hacia nuestra mesa"><span aria-hidden="true">➜</span><span>Nuestra mesa</span></div>
        </div>
      </div>

      <div className="madrid-panel">
        <p className="madrid-rule">Arrastra una pieza o toca una de sus flechas. Las mesas se mueven en horizontal y en vertical. Las demás piezas siguen su carril. Cada deslizamiento en línea recta cuenta como un movimiento.</p>
        <div className="madrid-counts" aria-live="polite">
          <div><span>Movimientos</span><strong>{moves}</strong></div>
          <div><span>Mínimo posible</span><strong>{OPTIMAL_MOVES}</strong></div>
        </div>
        <p className="madrid-feedback" role="status">
          {won ? '¡Carne servida!' : selected === null ? 'Lleva al camarero por el pasillo verde.' :
            BAR_PIECES[selected]!.label + (destinations.length === 0 ? ' · Sin espacio para moverse' : ' · Elige una flecha')}
        </p>
        {won && <div className="madrid-score">
          <strong>{moves === OPTIMAL_MOVES ? '★ Servicio perfecto' : '¡Pedido entregado!'}</strong>
          <span>{moves === OPTIMAL_MOVES ? 'Has encontrado el recorrido más corto.' : (moves - OPTIMAL_MOVES) + ' por encima del mínimo de ' + OPTIMAL_MOVES + ' movimientos.'}</span>
        </div>}
        <div className="madrid-actions">
          {won && <button type="button" className="btn btn-primary" onClick={onSolved}>Guardar el recuerdo</button>}
          <button type="button" className="btn" disabled={moves === 0 || won} onClick={() => setHistory((previous) => previous.slice(0, -1))}>Deshacer</button>
          <button type="button" className="btn" disabled={moves === 0} onClick={() => { cancelDrag(); setHistory([INITIAL_BAR]); setSelected(null); }}>Reiniciar</button>
        </div>
      </div>
    </div>
  );
}
