import { useRef, useState, type PointerEvent } from 'react';
import type { VenicePuzzle } from '../../types';
import { Lightbox } from '../Photos';
import {
  VENICE_CHANNELS, VENICE_DOCKS, VENICE_END, VENICE_HEIGHT, VENICE_LIMIT, VENICE_START, VENICE_WIDTH,
  checkVeniceMove, veniceUsed, type VeniceMove,
} from '../../lib/veniceRoute';

const warnings: Record<Exclude<VeniceMove, 'ok'>, string> = {
  distant: 'La góndola solo puede avanzar hasta un embarcadero conectado.',
  blocked: 'Ese canal está cerrado.',
  current: 'La corriente solo deja pasar en el sentido de la flecha.',
  used: 'Ya has pasado por ese tramo. Prueba otro canal o deshaz la última remada.',
  limit: 'Se han agotado las remadas. Deshaz parte del recorrido o vuelve al inicio.',
  missing: 'Aún faltan fotos. Vuelve al muelle de llegada cuando las hayas recogido todas.',
};

const islands = Array.from({ length: 9 }, (_, index) => {
  const corner = Math.floor(index / 3) * 4 + index % 3;
  const points = [corner, corner + 1, corner + 5, corner + 4].map((node) => VENICE_DOCKS[node]!);
  const x = points.reduce((sum, point) => sum + point.x, 0) / 4;
  const y = points.reduce((sum, point) => sum + point.y, 0) / 4;
  return { x, y, polygon: points.map((p) => [x + (p.x - x) * .79, y + (p.y - y) * .73].join(',')).join(' ') };
});

const channels = VENICE_CHANNELS.map((edge, index) => {
  const a = VENICE_DOCKS[edge.from]!;
  const b = VENICE_DOCKS[edge.to]!;
  const bend = index % 3 === 0 ? 19 : -15;
  const horizontal = edge.to - edge.from === 1;
  const control = { x: (a.x + b.x) / 2 + (horizontal ? 0 : bend), y: (a.y + b.y) / 2 + (horizontal ? bend : 0) };
  return {
    ...edge,
    path: 'M' + a.x + ' ' + a.y + 'Q' + control.x + ' ' + control.y + ' ' + b.x + ' ' + b.y,
    x: (a.x + b.x) / 4 + control.x / 2,
    y: (a.y + b.y) / 4 + control.y / 2,
    angle: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI,
  };
});

function VeniceMap({ used }: { used: Set<number> }) {
  return (
    <svg className="venice-art" viewBox={'0 0 ' + VENICE_WIDTH + ' ' + VENICE_HEIGHT} aria-hidden="true">
      <defs>
        <pattern id="venice-waves" width="44" height="31" patternUnits="userSpaceOnUse">
          <path d="M4 13q6-4 12 0t12 0m4 11h8" fill="none" stroke="#c1e5d4" strokeWidth="1.6" opacity=".39" strokeLinecap="round" />
        </pattern>
      </defs>
      <rect width="800" height="660" fill="#86b6ab" />
      <rect width="800" height="660" fill="url(#venice-waves)" />
      {islands.map(({ x, y, polygon }, index) => (
        <g key={index}>
          <polygon points={polygon} fill="#edd8ab" stroke="#c4a477" strokeWidth="5" strokeLinejoin="round" />
          <g transform={'translate(' + x + ' ' + y + ')'}>
            <path d="M-66 26H64M-8 25v-39" stroke="#cfb484" strokeWidth="6" strokeLinecap="round" />
            {[-48, -12, 31].map((left, house) => {
              const height = 25 + (index * 3 + house * 11) % 20;
              const color = ['#cd8969', '#edd295', '#cba8ae', '#e8b68a'][(index + house) % 4];
              return <g key={left} transform={'translate(' + left + ' ' + (house % 2 ? 10 : 0) + ')'}>
                <path d={'M0 9V' + -height + 'h30V9Z'} fill={color} stroke="#9c785e" strokeWidth="2" />
                <path d={'M-5 ' + -height + 'L14 ' + (-height - 14) + 'l20 14Z'} fill={house % 2 ? '#ad694d' : '#9e6253'} stroke="#855b4a" strokeWidth="2" />
                <path d="M7-6v-8m9 8v-8m8 8v-8M12 9V1" stroke="#765d55" strokeWidth="4" strokeLinecap="round" />
              </g>;
            })}
            <g fill="#73966a" stroke="#527b60" strokeWidth="2">
              <circle cx="-62" cy="10" r="8" /><circle cx="57" cy="19" r="9" />
            </g>
          </g>
        </g>
      ))}
      {channels.map(({ path, blocked }, index) => (
        <g key={index}>
          <path d={path} className="venice-channel" data-blocked={blocked} />
          {used.has(index) && <path d={path} className="venice-wake" />}
        </g>
      ))}
      {channels.map(({ x, y, blocked, flow, angle }, index) => (
        <g key={index} transform={'translate(' + x + ' ' + y + ') rotate(' + (angle + (flow < 0 ? 180 : 0)) + ')'}>
          {[3, 7, 12, 17, 22].includes(index) && <path d="M-8-20v40M8-20v40" stroke="#f5e5be" strokeWidth="5" strokeLinecap="round" />}
          {blocked && <><rect x="-19" y="-11" width="38" height="22" rx="5" fill="#943e3b" /><path d="M-12 0h24" stroke="#fff0d4" strokeWidth="4" strokeLinecap="round" /></>}
          {flow !== 0 && <path d="M-15 0h27M2-10l11 10L2 10" fill="none" stroke="#e9f8d8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
        </g>
      ))}
    </svg>
  );
}

export function VeniceRoutePuzzleView({ puzzle, onSolved }: { puzzle: VenicePuzzle; onSolved: () => void }) {
  const [route, setRoute] = useState([VENICE_START]);
  const routeRef = useRef(route);
  const [notice, setNotice] = useState('');
  const [openNode, setOpenNode] = useState<number | null>(null);
  const photoRef = useRef<number | null>(null);
  const pointer = useRef<number | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const photos = puzzle.memories.map(({ node }) => node);
  const current = route[route.length - 1]!;
  const used = veniceUsed(route);
  const collected = puzzle.memories.filter(({ node }) => route.includes(node));
  const remaining = VENICE_LIMIT - used.size;
  const won = current === VENICE_END;

  function setPhoto(node: number | null) {
    photoRef.current = node;
    setOpenNode(node);
    if (node === null) requestAnimationFrame(() => {
      const path = routeRef.current;
      board.current?.querySelector<HTMLButtonElement>('[data-venice-dock="' + path[path.length - 1] + '"]')?.focus();
    });
  }

  function saveRoute(path: number[]) {
    routeRef.current = path;
    setRoute(path);
    setNotice('');
  }

  function sail(to: number, quiet = false) {
    const path = routeRef.current;
    if (path[path.length - 1] === to || path[path.length - 1] === VENICE_END || photoRef.current !== null) return;
    const result = checkVeniceMove(path, to, photos);
    if (result !== 'ok') {
      if (!quiet || result !== 'distant') setNotice(warnings[result]);
      return;
    }
    saveRoute([...path, to]);
    if (photos.includes(to) && !path.includes(to)) {
      pointer.current = null;
      setPhoto(to);
    }
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-venice-dock]');
    if (event.button !== 0 || won || Number(target?.dataset.veniceDock) !== current) return;
    pointer.current = event.pointerId;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function draw(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== event.pointerId) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-venice-dock]');
    if (target && board.current?.contains(target)) sail(Number(target.dataset.veniceDock), true);
  }

  function stop() { pointer.current = null; }

  return (
    <div className="venice-game">
      <div className="venice-stage">
        <div className="venice-map" ref={board} onPointerDown={start} onPointerMove={draw}
          onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} aria-label="Mapa ficticio de los canales de Venecia">
          <VeniceMap used={used} />
          {VENICE_DOCKS.map(({ x, y, name }, index) => {
            const memory = photos.includes(index);
            const found = memory && route.includes(index);
            const here = index === current;
            const nearby = !won && checkVeniceMove(route, index, photos, used) === 'ok';
            const kind = index === VENICE_START ? 'start' : index === VENICE_END ? 'finish' : memory ? 'photo' : 'dock';
            return (
              <button key={index} type="button" className="venice-dock" data-venice-dock={index}
                data-kind={kind} data-current={here} data-next={nearby} data-found={found}
                style={{ left: x / VENICE_WIDTH * 100 + '%', top: y / VENICE_HEIGHT * 100 + '%' }}
                aria-current={here ? 'location' : undefined}
                aria-label={name + (here ? ', góndola aquí' : found ? ', foto recogida' : memory ? ', foto por recoger' : '')}
                disabled={won} onClick={() => sail(index)}>
                <span aria-hidden="true">{here ? '🛶' : found ? '✓' : memory ? '▣' : kind === 'start' ? '⚓' : kind === 'finish' ? '⚑' : '•'}</span>
                {(kind === 'start' || kind === 'finish') && <small aria-hidden="true">{kind === 'start' ? 'Salida' : 'Llegada'}</small>}
              </button>
            );
          })}
        </div>
        <div className="venice-legend">
          <span><b>▣</b> Foto</span><span><b>→</b> Corriente</span><span><b>⊖</b> Canal cerrado</span><span><b>•••</b> Tramo recorrido</span>
        </div>
      </div>

      <div className="venice-panel">
        <p className="venice-help">Arrastra desde la góndola o pulsa el siguiente embarcadero. Recoge todas las fotos y llega al muelle sin repetir tramos. Puedes volver a un embarcadero por otro canal.</p>
        <div className="venice-counts" aria-live="polite">
          <span><strong>{collected.length}/{photos.length}</strong> Fotos</span>
          <span><strong>{remaining}</strong> Remadas</span>
        </div>
        <div className="venice-album" aria-label="Recuerdos recuperados">
          {puzzle.memories.map(({ node, photo }) => route.includes(node) ? (
            <button type="button" key={node} onClick={() => setPhoto(node)} aria-label={'Ampliar: ' + photo.alt}>
              <img src={photo.src} alt="" draggable={false} />
            </button>
          ) : <span key={node} aria-hidden="true">◇</span>)}
        </div>
        <p className="venice-notice" role="status">
          {won ? '¡Hemos llegado con todas nuestras fotos!' : notice || (remaining === 0 ? warnings.limit : '')}
        </p>
        <div className="venice-actions">
          {won && <button type="button" className="btn btn-primary" onClick={onSolved}>Guardar el recuerdo</button>}
          <button type="button" className="btn" disabled={route.length === 1 || won} onClick={() => saveRoute(route.slice(0, -1))}>Deshacer remada</button>
          <button type="button" className="btn" disabled={route.length === 1} onClick={() => saveRoute([VENICE_START])}>Volver a la salida</button>
        </div>
      </div>
      {openNode !== null && <Lightbox photos={collected.map(({ photo }) => photo)} index={collected.findIndex(({ node }) => node === openNode)}
        onChange={(index) => setPhoto(collected[index]!.node)} onClose={() => setPhoto(null)} />}
    </div>
  );
}
