import { useRef, useState } from 'react';
import { crossRiver, initialRiver, type RiverAnimal, type RiverSide, type RiverState } from '../../lib/river';
import type { RiverPuzzle } from '../../types';

const label = (animal: RiverAnimal) => (animal.kind === 'sheep' ? 'Oveja ' : 'Lobo ') + animal.number;

function AnimalArt({ kind }: { kind: RiverAnimal['kind'] }) {
  return (
    <span className={'river-creature river-creature--' + kind} aria-hidden="true">
      <span className="creature-tail" />
      <span className="creature-body" />
      <span className="creature-leg creature-leg--back" />
      <span className="creature-leg creature-leg--front" />
      <span className="creature-head">
        <span className="creature-ear creature-ear--left" />
        <span className="creature-ear creature-ear--right" />
        <span className="creature-forelock" />
        <span className="creature-eye creature-eye--left" />
        <span className="creature-eye creature-eye--right" />
        <span className="creature-muzzle" />
      </span>
    </span>
  );
}

export function RiverPuzzleView({ puzzle, onSolved }: { puzzle: RiverPuzzle; onSolved: () => void }) {
  const [state, setState] = useState(() => initialRiver(puzzle));
  const [passengers, setPassengers] = useState<string[]>([]);
  const [history, setHistory] = useState<RiverState[]>([]);
  const [message, setMessage] = useState('');
  const finished = useRef(false);
  const done = state.animals.every((animal) => animal.side === 'right');

  const toggle = (animal: RiverAnimal) => {
    if (done || animal.side !== state.boat) return;
    if (passengers.includes(animal.id)) {
      setPassengers(passengers.filter((id) => id !== animal.id));
      setMessage('');
    } else if (passengers.length < puzzle.capacity) {
      setPassengers([...passengers, animal.id]);
      setMessage('');
    } else setMessage('La barca ya está llena. Baja a alguien para hacer sitio.');
  };

  const cross = () => {
    const next = crossRiver(puzzle, state, passengers);
    if (!next) {
      setMessage('En una orilla quedarían más lobos que ovejas. Cambia los pasajeros antes de cruzar.');
      return;
    }
    setHistory([...history, state]);
    setState(next);
    setPassengers([]);
    setMessage('¡Buen viaje! Elige quién sube para el siguiente cruce.');
  };

  const bank = (side: RiverSide) => (
    <section className={'river-bank river-bank--' + side} aria-label={side === 'left' ? 'Orilla de salida' : 'Orilla de llegada'}>
      <h3>{side === 'left' ? 'Salida' : 'Llegada'}</h3>
      <div className="river-animals">
        {state.animals.filter((animal) => animal.side === side && !passengers.includes(animal.id)).map((animal) => (
          <button type="button" className={'river-animal river-animal--' + animal.kind} key={animal.id}
            onClick={() => toggle(animal)} disabled={state.boat !== side || done}
            aria-label={label(animal) + (state.boat === side ? ', subir a la barca' : ', en la otra orilla')}>
            <AnimalArt kind={animal.kind} />
            <span>{label(animal)}</span>
          </button>
        ))}
      </div>
    </section>
  );

  return (
    <div className="river-game">
      <div className="river-summary">
        <span className="river-summary-label">Viajes <strong>{state.crossings}</strong></span>
        <span className="river-summary-label">A bordo <strong>{passengers.length} / {puzzle.capacity}</strong></span>
        <span className="river-summary-tip">{done ? '¡Todos a salvo!' : 'Toca los animales para subirlos'}</span>
      </div>
      <div className={'river-scene river-scene--' + state.boat}>
        {bank('left')}
        <div className="river-water">
          <div className="river-ripples" aria-hidden="true"><i /><i /><i /></div>
          <div className="river-boat-area">
            <div className="river-passengers" aria-label="Pasajeros en la barca">
              {Array.from({ length: puzzle.capacity }, (_, index) => {
                const animal = state.animals.find((entry) => entry.id === passengers[index]);
                return animal ? (
                  <button type="button" key={animal.id} className={'river-passenger river-animal--' + animal.kind}
                    aria-label={label(animal) + ', bajar de la barca'} onClick={() => toggle(animal)}>
                    <AnimalArt kind={animal.kind} />
                    <small>{label(animal)}</small>
                  </button>
                ) : <span className="river-empty-seat" key={index} aria-hidden="true"><span>+</span></span>;
              })}
            </div>
            <div className="river-boat" aria-hidden="true"><span /><i /><i /></div>
          </div>
        </div>
        {bank('right')}
      </div>
      <p className="river-side" role="status">{done ? '¡Todos han llegado a la otra orilla!' : 'La barca está en la ' + (state.boat === 'left' ? 'orilla de salida' : 'orilla de llegada') + '.'}</p>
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
          setState(initialRiver(puzzle));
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
