import { useState } from 'react';
import { COUCH_ASSEMBLY, COUCH_ASSEMBLY_SIDING, COUCH_LEVELS, COUCH_SIDINGS, COUCH_TRACKS_START, couchAssembled, couchModuleCanPivot, runCouchTrackMove, type TrackMove, type CouchTracksState } from '../../lib/couchTracks';

const upholstery = ['#cf8268', '#8da29a', '#b79461', '#ce8966'];
const plainNames = ['Brazo izquierdo', 'Asiento verde', 'Asiento dorado', 'Brazo derecho'];

function moduleName(module: number) {
  const abs = Math.abs(module);
  const arm = abs === 1 ? (module < 0 ? 'brazo hacia la izquierda' : 'brazo hacia la derecha')
    : abs === 4 ? (module < 0 ? 'brazo hacia la derecha' : 'brazo hacia la izquierda') : '';
  return plainNames[abs - 1] + (arm ? ', ' + arm : '');
}

function Module({ module }: { module: number }) {
  const abs = Math.abs(module);
  const armLeft = abs === 1 && module < 0 || abs === 4 && module > 0;
  return (
    <svg className="couch-module" viewBox="0 0 60 50" role="img" aria-label={moduleName(module)}>
      <rect x="3" y="5" width="54" height="43" rx="9" fill="#614034" />
      <rect x="4" y="4" width="52" height="39" rx="8" fill={upholstery[abs - 1]} stroke="#664539" strokeWidth="2.5" />
      <rect x="10" y="10" width="40" height="12" rx="5" fill="#fff0c5" fillOpacity=".3" />
      <rect x="9" y="24" width="42" height="14" rx="5" fill="#fff0c5" fillOpacity=".14" stroke="#6b4a3f" />
      {couchModuleCanPivot(module) && <rect x={armLeft ? 3 : 45} y="12" width="12" height="29" rx="4" fill="#f2ad7e" stroke="#704738" strokeWidth="2" />}
      <text x="30" y="36" textAnchor="middle" fill="#30251f" fontSize="23" fontWeight="800">{abs}</text>
    </svg>
  );
}

function Siding({ index, state, onMove }: { index: number; state: CouchTracksState; onMove: (move: TrackMove) => void }) {
  const track = COUCH_SIDINGS[index]!;
  const siding = state.sidings[index]!;
  const move: TrackMove = { kind: 'transfer', siding: index };
  const canTransfer = runCouchTrackMove(state, move) !== state;
  const slots = Array.from({ length: track.capacity }, (_, slot) => siding[slot] ?? 0);
  if (track.side === 'left') slots.reverse();
  const action = state.load ? 'Descargar en ' : 'Cargar desde ';
  return (
    <div className="couch-siding" data-side={track.side} data-docked={state.level === track.level}>
      <span className="couch-siding-name">{track.name}</span>
      <div className="couch-siding-line">
        <div className="couch-siding-slots" aria-label={track.name + ', ' + siding.length + ' de ' + track.capacity + ' módulos'}>
          {slots.map((module, slot) => {
            const placeholder = index === COUCH_ASSEMBLY_SIDING && !module ? COUCH_ASSEMBLY[slot] : undefined;
            return (
              <div className="couch-siding-slot" key={slot}>
                {module ? <Module module={module} /> : placeholder !== undefined && (
                  <span className="couch-slot-placeholder" aria-hidden="true"><Module module={placeholder} /></span>
                )}
              </div>
            );
          })}
        </div>
        <button type="button" className="couch-transfer" data-siding={index} disabled={!canTransfer}
          aria-label={action + track.name} title={action + track.name} onClick={() => onMove(move)}>
          <span aria-hidden="true">{track.side === 'left' ? (state.load ? '←' : '→') : (state.load ? '→' : '←')}</span>
        </button>
      </div>
    </div>
  );
}

function FinishedRoom() {
  return (
    <div className="couch-tracks-room">
      <div className="couch-room-picture" aria-hidden="true"><span /></div>
      <div className="couch-room-sofa" aria-label="Sofá montado">
        {COUCH_ASSEMBLY.map((module) => <Module key={module} module={module} />)}
      </div>
      <p>Ahora sí, ¿qué ponemos?</p>
    </div>
  );
}

export function CouchTracksPuzzleView({ onSolved }: { onSolved: () => void }) {
  const [history, setHistory] = useState([COUCH_TRACKS_START]);
  const state = history[history.length - 1]!;
  const won = couchAssembled(state);

  function move(action: TrackMove) {
    setHistory((previous) => {
      const current = previous[previous.length - 1]!;
      if (couchAssembled(current)) return previous;
      const next = runCouchTrackMove(current, action);
      return next === current ? previous : [...previous, next];
    });
  }

  return (
    <div className="couch-tracks-game">
      {won ? <FinishedRoom /> : (
        <div className="couch-tracks-board">
          <div className="couch-tracks-caption">Plano de la mudanza</div>
          <div className="couch-track-rows">
            {COUCH_LEVELS.map((level, index) => {
              const left = COUCH_SIDINGS.findIndex((track) => track.level === index && track.side === 'left');
              const right = COUCH_SIDINGS.findIndex((track) => track.level === index && track.side === 'right');
              return <div className="couch-track-row" key={level} data-docked={state.level === index}>
                {left !== -1 ? <Siding index={left} state={state} onMove={move} /> : <span className="couch-side-wall" aria-hidden="true" />}
                <button type="button" className="couch-lift-stop" data-level={index} aria-pressed={state.level === index}
                  aria-label={'Llevar plataforma a ' + level} onClick={() => move({ kind: 'lift', level: index })}>
                  <span>{level}</span>
                </button>
                {right !== -1 ? <Siding index={right} state={state} onMove={move} /> : <span className="couch-side-wall" aria-hidden="true" />}
              </div>;
            })}
            <div className="couch-lift" style={{ top: (state.level + .5) * 100 / COUCH_LEVELS.length + '%' }} aria-hidden="true">
              {state.load ? <Module module={state.load} /> : <span>⇅</span>}
            </div>
          </div>
          <div className="couch-tracks-dock">
            <p className="couch-tracks-status" role="status">
              {COUCH_LEVELS[state.level]} · {state.load ? 'Módulo ' + Math.abs(state.load) + ' en la plataforma' : 'Plataforma vacía'}
            </p>
            <button type="button" className="btn couch-pivot-action" disabled={!couchModuleCanPivot(state.load)} onClick={() => move({ kind: 'pivot' })}>
              ↻ Pivotar
            </button>
          </div>
        </div>
      )}
      <aside className="late-puzzle-panel couch-tracks-panel">
        {won ? <>
          <h3>¡Sofá montado!</h3>
          <p>Los cuatro módulos están en su sitio.</p>
        </> : <>
          <h3>Así debe quedar</h3>
          <div className="couch-track-target" aria-label="Orden y orientación de los módulos de izquierda a derecha">
            {COUCH_ASSEMBLY.map((module) => <Module key={module} module={module} />)}
          </div>
          <ul>
            <li>La plataforma lleva un módulo. Pulsa una planta para moverla y las flechas para cargar o descargar.</li>
            <li>Solo sale el módulo que toca la plataforma. Usa el rellano para aparcar los demás.</li>
            <li>Los brazos del sofá deben quedar hacia fuera. Puedes pivotarlos en la plataforma.</li>
          </ul>
        </>}
        <p className="late-puzzle-meter"><strong>{history.length - 1}</strong> movimientos</p>
        <div className="late-puzzle-actions">
          {won && <button type="button" className="btn btn-primary" onClick={onSolved}>Guardar el recuerdo</button>}
          <button type="button" className="btn" disabled={history.length === 1} onClick={() => setHistory((previous) => previous.slice(0, -1))}>Deshacer</button>
          <button type="button" className="btn" disabled={history.length === 1} onClick={() => setHistory([COUCH_TRACKS_START])}>Reiniciar</button>
        </div>
      </aside>
    </div>
  );
}
