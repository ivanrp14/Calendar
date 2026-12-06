import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { parkingCars, parkingSize, parkingExit, parkingInitial, parkingStops } from '../../lib/parkingPuzzle';

const toPercent = (cells: number) => `${cells / parkingSize * 100}%`;
const arrowKeys = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -parkingSize, ArrowDown: parkingSize } as const;

type CarDrag = {
  index: number;
  pointerId: number;
  origin: number;
  cellWidth: number;
  stops: number[];
};

export function TrappedCarPuzzleView({ onSolved }: { onSolved: () => void }) {
  const [history, setHistory] = useState([parkingInitial]);
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const drag = useRef<CarDrag | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const positions = history.at(-1)!;
  const won = positions[0] === parkingExit;
  const moves = history.length - 1;
  const car = parkingCars[selected]!;
  const stops = won ? [] : parkingStops(positions, selected);

  function slide(index: number, destination: number) {
    setHistory((previous) => {
      const current = previous.at(-1)!;
      if (current[0] === parkingExit || !parkingStops(current, index).includes(destination)) return previous;
      return [...previous, current.map((position, i) => i === index ? destination : position)];
    });
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (won || event.button !== 0 || !event.isPrimary || !board.current) return;
    const horizontal = parkingCars[index]!.step === 1;
    const bounds = board.current.getBoundingClientRect();
    setSelected(index);
    drag.current = {
      index, pointerId: event.pointerId,
      origin: horizontal ? event.clientX : event.clientY,
      cellWidth: (horizontal ? bounds.width : bounds.height) / parkingSize,
      stops: [positions[index]!, ...parkingStops(positions, index)],
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function dragOffset(event: PointerEvent<HTMLButtonElement>, active: CarDrag) {
    const { step } = parkingCars[active.index]!;
    if (active.cellWidth <= 0) return 0;
    const position = positions[active.index]!;
    const coordinate = step === 1 ? event.clientX : event.clientY;
    const target = (coordinate - active.origin) / active.cellWidth;
    const min = (Math.min(...active.stops) - position) / step;
    const max = (Math.max(...active.stops) - position) / step;
    return Math.max(min, Math.min(target, max));
  }

  function cancelDrag() {
    drag.current = null;
    setPreview(null);
  }

  function direction(step: number, delta: number) {
    if (step === 1) return delta < 0 ? { arrow: '←', label: 'a la izquierda' } : { arrow: '→', label: 'a la derecha' };
    return delta < 0 ? { arrow: '↑', label: 'hacia arriba' } : { arrow: '↓', label: 'hacia abajo' };
  }

  return (
    <div className="layton-game parking-game">
      <p className="layton-rule">Arrastra los vehículos por su carril y abre paso a nuestro coche blanco. También puedes seleccionar un coche y moverlo con las flechas.</p>
      <div className="parking-scene">
        <div className="parking-toolbar">
          <div className="parking-sign" aria-hidden="true"><span>P</span> Aparcamiento</div>
          <p className="layton-meter" aria-live="polite">{moves} {moves === 1 ? 'movimiento' : 'movimientos'}</p>
        </div>
        <div className="parking-lot" data-won={won}>
          <div className="parking-border" aria-hidden="true" />
          <div className="parking-board" ref={board} role="group" aria-label="Aparcamiento de seis por seis casillas">
            <div className="parking-exit-lane" aria-hidden="true" />
            {parkingCars.map((vehicle, i) => {
              const horizontal = vehicle.step === 1;
              const position = positions[i]!;
              const offset = i === selected ? preview ?? 0 : 0;
              const row = Math.floor(position / parkingSize);
              const column = position % parkingSize;
              return (
                <button key={vehicle.name} type="button" className="parking-car"
                  data-axis={horizontal ? 'x' : 'y'} data-kind={vehicle.kind} data-player={i === 0} data-dragging={i === selected && preview !== null}
                  aria-pressed={i === selected} disabled={won}
                  aria-label={`${vehicle.name}, fila ${row + 1}, columna ${column + 1}`}
                  style={{
                    left: toPercent(column + (horizontal ? offset : 0)), top: toPercent(row + (horizontal ? 0 : offset)),
                    width: toPercent(horizontal ? vehicle.length : 1), height: toPercent(horizontal ? 1 : vehicle.length),
                    '--car-length': vehicle.length,
                  } as CSSProperties}
                  onClick={() => setSelected(i)}
                  onPointerDown={(event) => startDrag(event, i)}
                  onPointerMove={(event) => {
                    const active = drag.current;
                    if (active?.pointerId === event.pointerId) setPreview(dragOffset(event, active));
                  }}
                  onPointerUp={(event) => {
                    const active = drag.current;
                    if (active?.pointerId !== event.pointerId) return;
                    const destination = position + Math.round(dragOffset(event, active)) * vehicle.step;
                    slide(i, destination);
                    cancelDrag();
                  }}
                  onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
                  onKeyDown={(event) => {
                    const delta = arrowKeys[event.key as keyof typeof arrowKeys];
                    if (!delta || Math.abs(delta) !== vehicle.step) return;
                    event.preventDefault();
                    setSelected(i);
                    slide(i, positions[i]! + delta);
                  }}>
                  <span className="parking-vehicle-art" aria-hidden="true">
                    <span className="parking-tires" />
                    <span className="parking-body">
                      <span className="parking-hood" />
                      <span className="parking-cabin">
                        <span className="parking-roof">{i > 0 && <span className="parking-car-number">{i}</span>}</span>
                      </span>
                      <span className="parking-lights" />
                      <span className="parking-trim" />
                      <span className="parking-bumper" />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="parking-exit" aria-label="Salida a la derecha"><span aria-hidden="true">➜</span>Salida</div>
        </div>
      </div>
      <div className="layton-panel parking-panel">
        <p className="layton-selection" role="status">
          {won ? '¡El coche ya está en la salida!' : stops.length ? car.name : `${car.name} · Sin espacio para moverse`}
        </p>
        {stops.length > 0 && (
          <div className="layton-actions" aria-label="Movimientos disponibles">
            {stops.map((stop) => {
              const delta = stop - positions[selected]!;
              const distance = Math.abs(delta) / car.step;
              const { arrow, label } = direction(car.step, delta);
              return <button type="button" className="btn parking-arrow" key={stop}
                aria-label={`Mover ${car.name} ${distance} ${distance === 1 ? 'casilla' : 'casillas'} ${label}`}
                onClick={() => slide(selected, stop)}>{arrow} {distance}</button>;
            })}
          </div>
        )}
        <div className="layton-actions">
          {won && <button className="btn btn-primary" type="button" onClick={onSolved}>¡Hemos salido!</button>}
          <button className="btn" type="button" disabled={!moves} onClick={() => { cancelDrag(); setHistory(history.slice(0, -1)); }}>Deshacer</button>
          <button className="btn" type="button" disabled={!moves} onClick={() => { cancelDrag(); setHistory([parkingInitial]); setSelected(0); }}>Reiniciar</button>
        </div>
      </div>
    </div>
  );
}
