import { useEffect, useRef, useState } from 'react';
import './RoadTripPuzzleView.css';

const cities = {
  venice: { name: 'Venecia', x: 82, y: 198, station: false },
  verona: { name: 'Verona', x: 157, y: 89, station: true },
  bologna: { name: 'Bolonia', x: 215, y: 242, station: false },
  lookout: { name: 'Mirador alpino', x: 313, y: 89, station: true },
  ljubljana: { name: 'Liubliana', x: 479, y: 89, station: true },
  coast: { name: 'Paso costero', x: 386, y: 242, station: false },
  pula: { name: 'Pula', x: 548, y: 242, station: false },
};
type City = keyof typeof cities;

interface Road {
  ends: [City, City];
  fuel: number;
  bend: [number, number];
  label: [number, number];
}

const roads: Road[] = [
  { ends: ['venice', 'verona'], fuel: 3, bend: [104, 133], label: [111, 143] },
  { ends: ['venice', 'bologna'], fuel: 4, bend: [135, 243], label: [144, 231] },
  { ends: ['verona', 'bologna'], fuel: 3, bend: [185, 143], label: [186, 152] },
  { ends: ['verona', 'lookout'], fuel: 4, bend: [235, 84], label: [235, 87] },
  { ends: ['bologna', 'lookout'], fuel: 3, bend: [259, 179], label: [262, 172] },
  { ends: ['bologna', 'coast'], fuel: 5, bend: [300, 257], label: [301, 250] },
  { ends: ['lookout', 'ljubljana'], fuel: 3, bend: [396, 83], label: [396, 86] },
  { ends: ['lookout', 'coast'], fuel: 4, bend: [352, 166], label: [350, 166] },
  { ends: ['ljubljana', 'coast'], fuel: 4, bend: [436, 161], label: [434, 163] },
  { ends: ['ljubljana', 'pula'], fuel: 4, bend: [520, 135], label: [517, 150] },
  { ends: ['coast', 'pula'], fuel: 3, bend: [465, 255], label: [467, 249] },
];

const start: City = 'venice';
const destination: City = 'pula';
const capacity = 10;
const initialFuel = 9;
const stopCount = Object.keys(cities).length;
const stationNames = Object.values(cities).filter((city) => city.station).map((city) => city.name);
const actionDuration = 1050;
const mapWidth = 620;
const mapHeight = 350;

function roadPath(road: Road, from = road.ends[0]) {
  const to = road.ends[0] === from ? road.ends[1] : road.ends[0];
  return `M${cities[from].x} ${cities[from].y} Q${road.bend.join(' ')} ${cities[to].x} ${cities[to].y}`;
}

export function RoadTripPuzzleView({ onSolved }: { onSolved: () => void }) {
  const [route, setRoute] = useState<City[]>([start]);
  const [fuel, setFuel] = useState(initialFuel);
  const [refueled, setRefueled] = useState(false);
  const [action, setAction] = useState<{ path: string } | 'refuel' | 'arrival' | null>(null);
  const [message, setMessage] = useState('');
  const pending = useRef<number | null>(null);
  useEffect(() => () => {
    if (pending.current !== null) window.clearTimeout(pending.current);
  }, []);

  const current = route.at(-1) ?? start;
  const city = cities[current];
  const options = roads.filter(({ ends }) => ends.includes(current)).map((road) => ({
    road,
    to: road.ends[0] === current ? road.ends[1] : road.ends[0],
  })).filter(({ to }) => !route.includes(to));
  const canRefuel = city.station && !refueled;
  const atFinish = current === destination;
  const readyForPula = route.length === stopCount - 1 && refueled;
  const driving = typeof action === 'object' && action !== null ? action : null;

  function animate(next: NonNullable<typeof action>, settle: () => void) {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      settle();
      return;
    }
    setAction(next);
    pending.current = window.setTimeout(() => {
      pending.current = null;
      setAction(null);
      settle();
    }, actionDuration);
  }

  function drive(road: Road, to: City) {
    if (road.fuel > fuel) {
      setMessage(`Para llegar a ${cities[to].name} necesitas ${road.fuel} L. Te quedan ${fuel} L.`);
      return;
    }
    if (to === destination && !readyForPula) {
      setMessage('Antes de llegar a Pula tienes que visitar las seis paradas anteriores y repostar una vez.');
      return;
    }
    setMessage('');
    setFuel(fuel - road.fuel);
    animate({ path: roadPath(road, current) }, () => {
      setRoute([...route, to]);
      if (to === destination) animate('arrival', onSolved);
    });
  }

  function refuel() {
    setMessage('');
    setRefueled(true);
    setFuel(capacity);
    animate('refuel', () => setMessage(`Depósito lleno en ${city.name}. Ya has usado tu único repostaje.`));
  }

  function reset() {
    setRoute([start]);
    setFuel(initialFuel);
    setRefueled(false);
    setMessage('');
  }

  const stranded = !canRefuel && !atFinish && options.every(({ road, to }) =>
    road.fuel > fuel || (to === destination && !readyForPula),
  );

  return (
    <div className="road-trip" data-animation={typeof action === 'string' ? action : undefined}>
      <div className="trip-dashboard" aria-live="polite">
        <div>
          <span>Gasolina</span>
          <strong>{fuel} / {capacity} L</strong>
          <span className="trip-gauge" aria-hidden="true"><span style={{ width: `${fuel / capacity * 100}%` }} /></span>
        </div>
        <div><span>Paradas</span><strong>{route.length} / {stopCount}</strong></div>
        <div><span>Repostaje</span><strong>{refueled ? 'Usado' : 'Disponible'}</strong></div>
      </div>
      <div className="trip-map-board" role="group" aria-label="Mapa del viaje">
        <svg className="trip-map" viewBox={`0 0 ${mapWidth} ${mapHeight}`} aria-hidden="true">
          <g className="trip-stamp" transform="translate(561 29) rotate(9)">
            <rect x="-20" y="-13" width="40" height="51" rx="1" />
            <path d="M-14 29V11Q0 3 14 11V29ZM-9 29V22a3 3 0 0 1 6 0v7m6 0v-7a3 3 0 0 1 6 0v7" />
            <text textAnchor="middle" y="2">POSTA</text>
          </g>
          <g className="trip-compass" transform="translate(48 265)">
            <circle r="13" />
            <path d="M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3Z" />
            <path className="trip-compass-needle" d="M0-12 3-3 0 0-3-3Z" />
            <text textAnchor="middle" y="-17">N</text>
          </g>
          <text className="trip-sea" x="306" y="325" textAnchor="middle">Mar Adriático</text>
          {roads.map((road) => {
            const index = route.indexOf(road.ends[0]);
            const traveled = index >= 0 && Math.abs(index - route.indexOf(road.ends[1])) === 1 && route.includes(road.ends[1]);
            return (
              <g key={road.ends.join('-')} className={traveled ? 'trip-road is-traveled' : 'trip-road'}>
                <path className="trip-road-edge" d={roadPath(road)} />
                <path className="trip-road-dashes" d={roadPath(road)} />
              </g>
            );
          })}
          {driving && <path d={driving.path} pathLength="100" className="trip-live-road" />}
          {roads.map(({ ends, fuel: cost, label: [x, y] }) => (
            <g key={ends.join('-')} className="trip-toll" transform={`translate(${x} ${y})`}>
              <circle r="12" />
              <text y="5" textAnchor="middle">{cost}</text>
            </g>
          ))}
          {(Object.keys(cities) as City[]).map((id) => {
            const stop = cities[id];
            return (
              <g key={id} className={route.includes(id) ? 'trip-stop is-visited' : 'trip-stop'} transform={`translate(${stop.x} ${stop.y})`}>
                {current === id && !driving && <circle key={id + action} r="12" className="trip-stop-ring" />}
                <circle r="9" />
                {stop.station && (
                  <g transform="translate(0 26)">
                    <g className={current === id && action === 'refuel' ? 'trip-pump is-pumping' : 'trip-pump'}>
                      <path d="M-7 7V-7H3V7ZM3-2h3l3 3v4a2 2 0 0 1-4 0V2M-9 8H5" />
                      <path className="trip-pump-window" d="M-5-5H1v5H-5Z" />
                    </g>
                  </g>
                )}
              </g>
            );
          })}
          <g transform={driving ? undefined : `translate(${city.x} ${city.y})`}>
            {driving && <animateMotion dur={`${actionDuration}ms`} path={driving.path} fill="freeze" />}
            <g transform="translate(-23 -17) scale(1.3)" className={driving ? 'trip-car is-driving' : 'trip-car'}>
              <path d="M0 13v-6l6-2 4-6h13l6 7 7 3v5H0Z" fill="#ab394a" stroke="#6b2435" strokeWidth="1.5" />
              <path d="m9 6 3-5h10l4 5Z" fill="#f6e8cd" />
              <circle cx="7" cy="14" r="4" /><circle cx="28" cy="14" r="4" />
              <path className="trip-wheel" d="M5 14h4M7 12v4" />
              <path className="trip-wheel" d="M26 14h4M28 12v4" />
            </g>
          </g>
          {action === 'arrival' && <text className="trip-arrival" x="462" y="221" textAnchor="middle">¡Llegamos a Pula!</text>}
        </svg>
        {(Object.keys(cities) as City[]).map((id) => {
          const stop = cities[id];
          const option = options.find(({ to }) => to === id);
          const available = Boolean(option) && action === null && !atFinish;
          const position = { left: `${stop.x / mapWidth * 100}%`, top: `${stop.y / mapHeight * 100}%` };
          if (!option) {
            return <span key={id} className="trip-map-name" style={position} aria-hidden="true">{stop.name}</span>;
          }
          return (
            <button type="button" className="trip-map-stop" key={id} style={position} disabled={!available}
              aria-label={`Ir a ${stop.name} · ${option.road.fuel} L`} onClick={() => drive(option.road, id)}>
              <span className="trip-map-name" aria-hidden="true">{stop.name}</span>
            </button>
          );
        })}
        {canRefuel && (
          <button type="button" className="trip-map-refuel" disabled={action !== null} onClick={refuel}
            style={{ left: `${city.x / mapWidth * 100}%`, top: `${city.y / mapHeight * 100}%` }}>
            <span aria-hidden="true">⛽</span> Repostar
          </button>
        )}
      </div>
      <details className="trip-legend">
        <summary>Carreteras y gasolineras</summary>
        <p>Gasolineras: {stationNames.join(' · ')}.</p>
        <ul>
          {roads.map(({ ends: [a, b], fuel: cost }) => (
            <li key={a + b}>{cities[a].name} – {cities[b].name} · {cost} L</li>
          ))}
        </ul>
      </details>
      <div className="trip-controls">
        <div className="trip-controls-heading">
          <h3>{city.name}</h3>
          <button type="button" className="btn" disabled={action !== null} onClick={reset}>Reiniciar ruta</button>
        </div>
        <p className="trip-route">{route.map((stop) => cities[stop].name).join(' → ')}</p>
        <p className="trip-feedback" role="status">{action === 'refuel' ? 'Llenando el depósito…' : action === 'arrival' ? '¡Llegamos a Pula!' : action ? 'En carretera…' : message || (stranded ? 'Te has quedado sin una ruta viable. Reinicia y prueba otro camino.' : '')}</p>
      </div>
    </div>
  );
}
