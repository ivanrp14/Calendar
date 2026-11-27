import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import {
  ANGLES, CUP_RANGE, CUP_Y, INITIAL_MACHINE, RAMPS, SIZE, START, STEP,
  clamp, runMachine, type Attempt, type Point, type RampId,
} from '../../lib/toothbrush';
import type { ToothbrushPuzzle } from '../../types';

type Piece = RampId | 'cup';
type Drag = { piece: Piece; pointerId: number; offset: Point };
const pieces = ['red', 'blue', 'cup'] as const;
const names = { red: 'Rampa coral', blue: 'Rampa azul', cup: 'Vaso' };
const colors = {
  red: { top: '#f5a082', edge: '#bc594c', dark: '#642e32' },
  blue: { top: '#8fd4dc', edge: '#478aa1', dark: '#29495d' },
};
const boardPosition = (x: number, y: number): CSSProperties => ({ left: x / SIZE * 100 + '%', top: y / SIZE * 100 + '%' });
const trace = (frames: Attempt['frames'], last: number) => frames.slice(0, last + 1)
  .filter((_, index) => index % 5 === 0).map(({ x, y }) => Math.round(x) + ',' + Math.round(y)).join(' ');

function feedback(attempt: Attempt) {
  if (attempt.success) return '¡El cepillo está en su vaso!';
  if (!attempt.contacts.includes('red') || !attempt.contacts.includes('blue')) return 'El cepillo no ha pasado por las dos rampas. Prueba a cambiar su posición o inclinación.';
  if (attempt.cupLanding) return 'El cepillo ha caído fuera del vaso. Sigue la estela para ajustar la caída.';
  return 'El cepillo se ha quedado en una rampa o se ha salido del tablero. Prueba a cambiar la inclinación.';
}

export function ToothbrushPuzzleView({ puzzle, onSolved }: { puzzle: ToothbrushPuzzle; onSolved: () => void }) {
  const [machine, setMachine] = useState(INITIAL_MACHINE);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [previousPath, setPreviousPath] = useState<{ line: string; landing: Point | null } | null>(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [selected, setSelected] = useState<Piece>('red');
  const [dragging, setDragging] = useState<Piece | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const running = attempt !== null && frameIndex < attempt.frames.length - 1;
  const editable = attempt === null;
  const won = !!attempt?.success && !running;
  const brush = attempt?.frames[frameIndex] ?? { ...START, angle: -28 };

  useEffect(() => {
    if (!attempt) return;
    let animation = 0;
    let start: number | undefined;
    const animate = (time: number) => {
      start ??= time;
      const index = Math.min(attempt.frames.length - 1, Math.floor((time - start) / (STEP * 1000)));
      setFrameIndex(index);
      if (index < attempt.frames.length - 1) animation = requestAnimationFrame(animate);
    };
    animation = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animation);
  }, [attempt]);

  function pointOnBoard(event: PointerEvent<HTMLButtonElement>): Point {
    const rect = board.current!.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * SIZE / rect.width, y: (event.clientY - rect.top) * SIZE / rect.height };
  }

  function movePiece(piece: Piece, point: Point) {
    setMachine((previous) => {
      if (piece === 'cup') return { ...previous, cupX: clamp(Math.round(point.x), CUP_RANGE.min, CUP_RANGE.max) };
      const bounds = RAMPS[piece];
      return {
        ...previous,
        [piece]: {
          ...previous[piece],
          x: clamp(Math.round(point.x), bounds.minX, bounds.maxX),
          y: clamp(Math.round(point.y), bounds.minY, bounds.maxY),
        },
      };
    });
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, piece: Piece) {
    if (!editable || event.button !== 0) return;
    const point = pointOnBoard(event);
    const position = piece === 'cup' ? { x: machine.cupX, y: CUP_Y + 48 } : machine[piece];
    drag.current = { piece, pointerId: event.pointerId, offset: { x: point.x - position.x, y: point.y - position.y } };
    event.currentTarget.setPointerCapture(event.pointerId);
    setSelected(piece);
    setDragging(piece);
  }

  function onMove(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || event.pointerId !== active.pointerId) return;
    const point = pointOnBoard(event);
    movePiece(active.piece, { x: point.x - active.offset.x, y: point.y - active.offset.y });
  }

  function endDrag() {
    drag.current = null;
    setDragging(null);
  }

  function rewind(rememberPath = true) {
    endDrag();
    setPreviousPath(rememberPath && attempt ? {
      line: trace(attempt.frames, frameIndex),
      landing: running ? null : attempt.cupLanding,
    } : null);
    setFrameIndex(0);
    setAttempt(null);
  }

  function release() {
    endDrag();
    setFrameIndex(0);
    setAttempt(runMachine(machine));
  }

  const trail = attempt ? trace(attempt.frames, frameIndex) : previousPath?.line;
  const landing = attempt ? (!running && !won ? attempt.cupLanding : null) : previousPath?.landing;
  const completedContacts = attempt && !running ? attempt.contacts : attempt?.frames.slice(0, frameIndex + 1).flatMap((frame) => frame.contact ? [frame.contact] : []);
  const ramp = selected === 'cup' ? null : machine[selected];

  return (
    <div className="brush-workspace">
      <div className="brush-scene-wrap">
        <div className="brush-board" ref={board}>
          <img className="brush-background" src={puzzle.illustration} alt="La pareja mira hacia el techo del baño." draggable={false} />
          <svg className="brush-overlay" viewBox="0 0 1024 1024" aria-hidden="true">
            <defs>
              <linearGradient id="brush-glass"><stop stopColor="#77c2d5" stopOpacity=".76" /><stop offset=".48" stopColor="#ebfffc" stopOpacity=".48" /><stop offset="1" stopColor="#71c5df" stopOpacity=".85" /></linearGradient>
            </defs>
            <path d="M686 954H974" stroke="#345660" strokeWidth="14" strokeLinecap="round" />
            <path d="M687 950H973" stroke="#96bdc8" strokeWidth="5" strokeLinecap="round" />
            {(['red', 'blue'] as const).map((id) => {
              const { x, y, angle } = machine[id];
              const { width } = RAMPS[id];
              const { dark, edge, top } = colors[id];
              return <g key={id} transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ')'}>
                <rect x={-width / 2} y="2" width={width} height="26" rx="9" fill={edge} stroke={dark} strokeWidth="5" />
                <rect x={-width / 2} y="-2" width={width} height="15" rx="7" fill={top} stroke={dark} strokeWidth="4" />
                <path d={'M' + (-width / 2 + 13) + ' 3h' + (width - 26)} stroke="#fff5de" strokeWidth="3" strokeLinecap="round" />
                <circle cx={-width / 2 + 15} cy="20" r="3" fill={dark} />
                <circle cx={width / 2 - 15} cy="20" r="3" fill={dark} />
              </g>;
            })}
            {trail && <polyline className="brush-trail" data-running={running} points={trail} />}
            {landing && (
              <circle className="brush-landing" cx={landing.x} cy={landing.y} r="13" />
            )}
            <ellipse cx={machine.cupX} cy={CUP_Y} rx="40" ry="12" fill="#9bc8cc" stroke="#315161" strokeWidth="5" />
            <g transform={'translate(' + brush.x + ' ' + brush.y + ') rotate(' + brush.angle + ')'}>
              <rect x="-7" y="-38" width="14" height="79" rx="7" fill="#63d4c3" stroke="#29444d" strokeWidth="4" />
              <path d="M0-14v42" stroke="#d4f6ee" strokeWidth="2" strokeLinecap="round" />
              <rect x="-11" y="-44" width="20" height="21" rx="4" fill="#fff5d6" stroke="#29444d" strokeWidth="3" />
              <path d="M-6-39v11m5-11v11m5-11v11" stroke="#879287" strokeWidth="1.5" />
            </g>
            <g transform={'translate(' + machine.cupX + ' ' + CUP_Y + ')'}>
              <path d="M-40 0Q0 20 40 0L30 63Q26 73 0 73T-30 63Z" fill="url(#brush-glass)" stroke="#315161" strokeWidth="5" />
              <path d="M-29 16l7 40m43-39-4 28" fill="none" stroke="#f4fffc" strokeWidth="4" strokeLinecap="round" />
            </g>
          </svg>
          {pieces.map((piece) => {
            const position = piece === 'cup' ? { x: machine.cupX, y: CUP_Y + 48 } : machine[piece];
            return <button key={piece} type="button" className={'brush-hotspot brush-handle brush-handle--' + piece} style={boardPosition(position.x, position.y)}
              aria-label={'Mover ' + names[piece].toLowerCase()} aria-pressed={selected === piece}
              data-dragging={dragging === piece} disabled={!editable}
              onClick={() => setSelected(piece)} onPointerDown={(event) => startDrag(event, piece)}
              onPointerMove={onMove} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>⠿</button>;
          })}
          <button type="button" className="brush-hotspot brush-drop" style={boardPosition(282, 865)}
            aria-label="Activar la gravedad" disabled={!editable} onClick={release}>Soltar</button>
        </div>
        <ol className="brush-route" aria-label="Recorrido del cepillo">
          {pieces.map((part, index) => (
            <li key={part} data-hit={completedContacts?.includes(part) ?? false}>
              <span aria-hidden="true">{completedContacts?.includes(part) ? '✓' : index + 1}</span>
              {names[part]}
            </li>
          ))}
        </ol>
      </div>
      <div className="brush-controls">
        <p className="brush-guide">Arrastra las piezas con el asa. Haz que el cepillo pase por <strong>las dos rampas</strong> antes de caer en el vaso.</p>
        <fieldset className="brush-setting" disabled={!editable}>
          <legend>Ajustar el recorrido</legend>
          <div className="brush-piece-picker">
            {pieces.map((piece) => <button key={piece} type="button" aria-pressed={selected === piece} onClick={() => setSelected(piece)}>{names[piece]}</button>)}
          </div>
          <label className="brush-slider">Desplazar {selected === 'cup' ? 'el vaso' : 'la rampa'}
            <input type="range" min={selected === 'cup' ? CUP_RANGE.min : RAMPS[selected].minX} max={selected === 'cup' ? CUP_RANGE.max : RAMPS[selected].maxX}
              value={ramp?.x ?? machine.cupX} onChange={(event) => movePiece(selected, { x: Number(event.target.value), y: ramp?.y ?? CUP_Y })} />
          </label>
          {selected !== 'cup' && <>
            <label className="brush-slider">Altura de la rampa
              <input type="range" dir="rtl" min={RAMPS[selected].minY} max={RAMPS[selected].maxY} value={machine[selected].y}
                onChange={(event) => movePiece(selected, { x: machine[selected].x, y: Number(event.target.value) })} />
            </label>
            <label className="brush-slider">Inclinación <output>{machine[selected].angle}°</output>
              <input type="range" min={ANGLES[0]} max={ANGLES[ANGLES.length - 1]} step="8" value={machine[selected].angle}
                onChange={(event) => setMachine({ ...machine, [selected]: { ...machine[selected], angle: Number(event.target.value) } })} />
            </label>
          </>}
        </fieldset>
        <p className="brush-result" role="status" data-result={won ? 'win' : attempt && !running ? 'miss' : undefined}>
          {running ? 'Cepillo en movimiento…' : attempt ? feedback(attempt) : ''}
        </p>
        <div className="brush-actions">
          {editable && <button type="button" className="btn btn-primary brush-launch" onClick={release}>Soltar el cepillo</button>}
          {won && <button type="button" className="btn btn-primary" onClick={onSolved}>Guardar el recuerdo</button>}
          {attempt && <button type="button" className="btn" onClick={() => rewind()}>Rebobinar</button>}
          <button type="button" className="btn" onClick={() => { setMachine(INITIAL_MACHINE); setSelected('red'); rewind(false); }}>Reiniciar</button>
        </div>
      </div>
    </div>
  );
}
