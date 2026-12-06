import { useRef, useState } from 'react';
import { crossRiver, initialRiver, riverCargo, riverRule, type RiverId, type RiverSide, type RiverState } from '../../lib/river';
import type { RiverPuzzle } from '../../types';
import { SheetSprite } from './SheetSprite';

function CargoArt({ id, src }: { id: RiverId; src: string }) {
  return (
    <span className="river-art" data-pet={riverCargo[id].pet} aria-hidden="true">
      <SheetSprite src={src} sheet={[1672, 941]} crop={riverCargo[id].crop} />
    </span>
  );
}

export function RiverPuzzleView({ puzzle, onSolved }: { puzzle: RiverPuzzle; onSolved: () => void }) {
  const [state, setState] = useState(initialRiver);
  const [passengers, setPassengers] = useState<RiverId[]>([]);
  const [history, setHistory] = useState<RiverState[]>([]);
  const [message, setMessage] = useState('');
  const finished = useRef(false);
  const done = state.cargo.length > 0 && state.cargo.every((item) => item.side === 'right');

  const toggle = (id: RiverId) => {
    if (done || !state.cargo.some((item) => item.id === id && item.side === state.boat)) return;
    if (passengers.includes(id)) {
      setPassengers(passengers.filter((passenger) => passenger !== id));
      setMessage('');
    } else if (passengers.length < puzzle.capacity) {
      setPassengers([...passengers, id]);
      setMessage('');
    } else setMessage('La barca ya está llena. Baja una ficha para hacer sitio.');
  };

  const cross = () => {
    const result = crossRiver(puzzle, state, passengers);
    if ('error' in result) {
      setMessage(result.error);
      return;
    }
    setHistory([...history, state]);
    setState(result.next);
    setPassengers([]);
    setMessage(result.next.cargo.every((item) => item.side === 'right') ? '' : 'Elige qué llevar en el siguiente cruce.');
  };

  const bank = (side: RiverSide) => (
    <section className={'river-bank river-bank--' + side} aria-label={side === 'left' ? 'Orilla de salida' : 'Orilla de llegada'}>
      <h3>{side === 'left' ? 'Salida' : 'Llegada'}</h3>
      <div className="river-animals">
        {state.cargo.filter((item) => item.side === side && !passengers.includes(item.id)).map(({ id }) => (
          <button type="button" className="river-animal" key={id}
            onClick={() => toggle(id)} disabled={state.boat !== side || done}
            aria-label={riverCargo[id].name + (state.boat === side ? ', subir a la barca' : ', en la otra orilla')}>
            <CargoArt id={id} src={puzzle.artwork} />
            <span>{riverCargo[id].name}</span>
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <div className="river-game">
      <div className="river-rules">
        <h3>La regla de las orillas</h3>
        <p>{riverRule}</p>
      </div>
      <div className="river-summary">
        <span className="river-summary-label">Viajes <strong>{state.crossings}</strong></span>
        <span className="river-summary-label">A bordo <strong>{passengers.length} / {puzzle.capacity}</strong></span>
        <span className="river-summary-tip">{done ? '¡Todos a salvo!' : 'Toca una mascota o un cuenco para subirlo'}</span>
      </div>
      <div className={'river-scene river-scene--' + state.boat}>
        {bank('left')}
        <div className="river-water">
          <div className="river-ripples" aria-hidden="true"><i /><i /><i /></div>
          <div className="river-boat-area">
            <div className="river-passengers" aria-label="Pasajeros en la barca">
              {Array.from({ length: puzzle.capacity }, (_, index) => {
                const id = passengers[index];
                return id ? (
                  <button type="button" key={id} className="river-passenger"
                    aria-label={riverCargo[id].name + ', bajar de la barca'} onClick={() => toggle(id)}>
                    <CargoArt id={id} src={puzzle.artwork} />
                    <small>{riverCargo[id].name}</small>
                  </button>
                ) : <span className="river-empty-seat" key={index} aria-hidden="true"><span>+</span></span>;
              })}
            </div>
            <div className="river-boat" aria-hidden="true"><span /><i /><i /></div>
          </div>
        </div>
        {bank('right')}
      </div>
      <p className="river-side" role="status">{done ? '¡Todos han cruzado con el pienso!' : 'La barca está en la ' + (state.boat === 'left' ? 'orilla de salida' : 'orilla de llegada') + '.'}</p>
      <div className="river-actions">
        <button type="button" className="btn btn-primary" onClick={cross} disabled={!passengers.length || done}>Cruzar el río</button>
        <button type="button" className="btn" disabled={!history.length} onClick={() => {
          const previous = history[history.length - 1];
          if (!previous) return;
          setState(previous);
          setHistory(history.slice(0, -1));
          setPassengers([]);
          setMessage('Has vuelto al cruce anterior.');
        }}>Deshacer cruce</button>
        <button type="button" className="btn" onClick={() => {
          setState(initialRiver());
          setPassengers([]);
          setHistory([]);
          setMessage('Todos han vuelto a la orilla de salida.');
        }}>Empezar de nuevo</button>
      </div>
      <p className="feedback" role="status">{message}</p>
      {done && <button type="button" className="btn btn-primary" onClick={() => {
        if (finished.current) return;
        finished.current = true;
        onSolved();
      }}>Terminar la travesía</button>}
    </div>
  );
}
