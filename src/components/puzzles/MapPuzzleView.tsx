import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { checkMap, formatCoords, formatDistance, project, unproject, WORLD_H, WORLD_W, type LatLng, type MapResult } from '../../lib/geo';
import { layoutLabels } from '../../lib/mapLabels';
import { satelliteOverview, satelliteTiles } from '../../lib/satellite';
import { normalizeText } from '../../lib/text';
import type { MapCity, WorldMapData } from '../../lib/worldMap';
import type { MapPuzzle } from '../../types';

interface Props {
  puzzle: MapPuzzle;
  onSolved: () => void;
  pendingCoordinates?: string[];
}

interface View {
  cx: number;
  cy: number;
  /** 1 = vista general. */
  zoom: number;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 180;
const fitWorld = (): View => ({ cx: WORLD_W / 2, cy: WORLD_H / 2, zoom: 1 });

const clampAxis = (center: number, half: number, max: number) =>
  half * 2 >= max ? max / 2 : Math.min(Math.max(center, half), max - half);

const dimensions = (zoom: number, aspect: number) => {
  const width = Math.max(WORLD_W, WORLD_H * aspect * 0.85) / zoom;
  return { width, height: width / aspect };
};

const clampView = (v: View, aspect: number): View => {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.zoom));
  const { width, height } = dimensions(zoom, aspect);
  return { zoom, cx: clampAxis(v.cx, width / 2, WORLD_W), cy: clampAxis(v.cy, height / 2, WORLD_H) };
};

const zoomAt = (v: View, zoom: number, fx: number, fy: number, aspect: number): View => {
  const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
  const previous = dimensions(v.zoom, aspect);
  const current = dimensions(next, aspect);
  return clampView({
    zoom: next,
    cx: v.cx + (fx - 0.5) * (previous.width - current.width),
    cy: v.cy + (fy - 0.5) * (previous.height - current.height),
  }, aspect);
};

const PIN_COLORS = ['#e0487f', '#f08a24', '#2f9e8f', '#7a5cd1', '#3b82c4'];

export function MapPuzzleView({ puzzle, onSolved, pendingCoordinates = [] }: Props) {
  const [world, setWorld] = useState<WorldMapData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [view, setView] = useState<View>(fitWorld);
  const [guesses, setGuesses] = useState<Record<string, LatLng>>({});
  const [results, setResults] = useState<Record<string, MapResult>>({});
  const [step, setStep] = useState(0);
  const [viewport, setViewport] = useState({ width: 600, height: 440 });
  const [showSatellite, setShowSatellite] = useState(true);
  const [satelliteFailed, setSatelliteFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<MapCity>();
  const worldClip = useId();

  const svgRef = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ moved: false, startDist: 0, startZoom: 1, originX: 0, originY: 0 });

  const target = puzzle.targets[step] ?? puzzle.targets[0]!;
  const stepIndex = puzzle.targets.findIndex((t) => t.id === target.id);
  const placed = guesses[target.id];
  const result = results[target.id];
  const aspect = viewport.width / viewport.height;
  const visible = clampView(view, aspect);

  useEffect(() => {
    let cancelled = false;
    import('../../lib/worldMap')
      .then((m) => {
        if (!cancelled) setWorld(m.buildWorldMap());
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) setViewport({ width, height });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [world]);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      e.preventDefault();
      const fx = (e.clientX - rect.left) / rect.width;
      const fy = (e.clientY - rect.top) / rect.height;
      const ratio = rect.width / rect.height;
      setView((v) => zoomAt(clampView(v, ratio), v.zoom * Math.exp(-e.deltaY * 0.0015), fx, fy, ratio));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [world]);

  const place = (x: number, y: number) => {
    if (result?.ok || x < 0 || x > WORLD_W || y < 0 || y > WORLD_H) return;
    setGuesses((prev) => ({ ...prev, [target.id]: unproject(x, y) }));
    setResults((prev) => {
      const { [target.id]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (pointers.current.size === 0) {
      gesture.current = { ...gesture.current, moved: false, originX: e.clientX, originY: e.clientY };
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      gesture.current = {
        ...gesture.current,
        moved: true,
        startDist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        startZoom: view.zoom,
      };
    }
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = rect.width / rect.height;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      const { originX, originY } = gesture.current;
      if (!gesture.current.moved && Math.hypot(e.clientX - originX, e.clientY - originY) > 6) gesture.current.moved = true;
      if (!gesture.current.moved) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      setView((v) => {
        const current = clampView(v, ratio);
        const { width, height } = dimensions(v.zoom, ratio);
        return clampView({ ...v, cx: current.cx - (dx / rect.width) * width, cy: current.cy - (dy / rect.height) * height }, ratio);
      });
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const fx = ((a.x + b.x) / 2 - rect.left) / rect.width;
      const fy = ((a.y + b.y) / 2 - rect.top) / rect.height;
      setView((v) => zoomAt(clampView(v, ratio), gesture.current.startZoom * (dist / gesture.current.startDist), fx, fy, ratio));
    }
  };

  const onPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    const wasTap = pointers.current.has(e.pointerId) && pointers.current.size === 1
      && !gesture.current.moved && e.type === 'pointerup';
    pointers.current.delete(e.pointerId);
    if (wasTap) {
      const rect = e.currentTarget.getBoundingClientRect();
      const fx = (e.clientX - rect.left) / rect.width;
      const fy = (e.clientY - rect.top) / rect.height;
      if (fx >= 0 && fx <= 1 && fy >= 0 && fy <= 1) place(x0 + fx * vw, y0 + fy * vh);
    }
  };

  const zoomBy = (factor: number) => setView((v) => zoomAt(clampView(v, aspect), v.zoom * factor, 0.5, 0.5, aspect));

  const onMapKey = (event: KeyboardEvent<SVGSVGElement>) => {
    const directions: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
    };
    const direction = directions[event.key];
    if (direction) {
      const [x, y] = direction;
      setView(clampView({ ...visible, cx: visible.cx + x * vw / 5, cy: visible.cy + y * vh / 5 }, aspect));
    } else if (event.key === 'Enter') place(visible.cx, visible.cy);
    else if (event.key === '+' || event.key === '-') zoomBy(event.key === '+' ? 1.7 : 1 / 1.7);
    else return;
    event.preventDefault();
  };

  const allPlaced = puzzle.targets.every((t) => guesses[t.id]);
  const isLast = stepIndex >= puzzle.targets.length - 1;

  const checkCurrent = () => {
    if (!placed || pendingCoordinates.includes(target.id)) return;
    const merged = { ...guesses, [target.id]: placed };
    const one = checkMap(puzzle, { [target.id]: placed });
    const r = one[target.id];
    if (!r) return;
    setResults((prev) => ({ ...prev, [target.id]: r }));
    if (!r.ok) return;
    if (isLast) {
      const all = checkMap(puzzle, merged);
      setResults(all);
      const firstUnsolved = puzzle.targets.findIndex((entry) => !all[entry.id]?.ok);
      if (firstUnsolved < 0) onSolved();
      else setStep(firstUnsolved);
      return;
    }
    setStep((s) => Math.min(s + 1, puzzle.targets.length - 1));
  };

  const checkAll = () => {
    if (pendingCoordinates.length) return;
    const next = checkMap(puzzle, guesses);
    setResults(next);
    if (puzzle.targets.every((t) => next[t.id]?.ok)) onSolved();
    else {
      const firstBad = puzzle.targets.findIndex((t) => !next[t.id]?.ok);
      if (firstBad >= 0) setStep(firstBad);
    }
  };

  const { width: vw, height: vh } = dimensions(visible.zoom, aspect);
  const x0 = visible.cx - vw / 2;
  const y0 = visible.cy - vh / 2;
  const px = vw / viewport.width;
  const pinRadius = 12 * px;
  const satelliteActive = showSatellite && !satelliteFailed;
  const tiles = satelliteActive ? satelliteTiles({ x0, y0, width: vw, height: vh }, viewport.width) : [];

  const searchTerm = normalizeText(query);
  const cityMatches = useMemo(() => {
    if (!world || !searchTerm) return [];
    const starts: MapCity[] = [];
    const contains: MapCity[] = [];
    for (const city of world.cities) {
      const name = normalizeText(city.name);
      if (name === searchTerm) starts.unshift(city);
      else if (name.startsWith(searchTerm)) starts.push(city);
      else if (name.includes(searchTerm)) contains.push(city);
    }
    return [...starts, ...contains].slice(0, 6);
  }, [world, searchTerm]);

  const goToCity = (city: MapCity) => {
    setSelectedCity(city);
    setQuery('');
    setView(clampView({ cx: city.x, cy: city.y, zoom: 34 }, aspect));
    svgRef.current?.focus({ preventScroll: true });
  };

  const countries = world ? (view.zoom < 3 ? world.coarse : world.detailed) : [];
  const visibleCountries = countries.filter(
    (c) => c.always || (c.x1 >= x0 && c.x0 <= x0 + vw && c.y1 >= y0 && c.y0 <= y0 + vh),
  );
  const labels = useMemo(
    () =>
      world
        ? layoutLabels({
            cities: world.cities,
            countries: world.coarse,
            view: { x0, y0, width: vw, height: vh },
            pxWidth: viewport.width,
            zoom: view.zoom,
            selected: selectedCity,
          })
        : { cities: [], countries: [] },
    [world, x0, y0, vw, vh, viewport.width, view.zoom, selectedCity],
  );

  const statusOf = (id: string) => {
    const r = results[id];
    if (r?.ok) return 'done';
    if (r && !r.ok) return 'bad';
    if (guesses[id]) return 'placed';
    return 'todo';
  };

  return (
    <div className="puzzle map-puzzle">
      <div className="map-sidebar">
        <div className="map-steps" role="group" aria-label="Preguntas del mapa">
          {puzzle.targets.map((t, i) => {
            const st = statusOf(t.id);
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={i === stepIndex}
                className={`map-step ${i === stepIndex ? 'is-active' : ''} is-${st}`}
                onClick={() => setStep(i)}
                aria-label={`Pregunta ${i + 1}${t.title ? `: ${t.title}` : ''}`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        <div className="map-question-card">
          <p className="map-question-kicker">
            Pregunta {stepIndex + 1} de {puzzle.targets.length}
            {target.title ? ` · ${target.title}` : ''}
          </p>
          <p className="map-question-text">{target.question}</p>
          {target.photo && <img className="map-memory" src={target.photo.src} alt={target.photo.alt} draggable={false} />}
          <p className="map-question-hint" role="status">
            {result?.ok
              ? '✓ Correcto. Pasa a la siguiente o comprueba el resto.'
              : result
                ? `✗ A unos ${formatDistance(result.distanceKm)}. Mueve el pin y vuelve a comprobar.`
                : placed
                  ? (pendingCoordinates.includes(target.id) ? 'Pin colocado. Puedes cambiar de foto o moverlo.' : 'Pin colocado. Comprueba o toca otro punto para moverlo.')
                  : 'Toca el lugar en el mapa para colocar el pin.'}
          </p>
        </div>
        <div className="map-actions">
          {pendingCoordinates.includes(target.id) && <p className="puzzle-help">Puedes colocar tu pin. La comprobación estará disponible cuando estén preparados los lugares.</p>}
          <button type="button" className="btn btn-primary" disabled={!placed || !!result?.ok || pendingCoordinates.includes(target.id)} onClick={checkCurrent}>
            {isLast ? 'Comprobar y terminar' : 'Comprobar y seguir'}
          </button>
          {allPlaced && !pendingCoordinates.length && <button type="button" className="btn" onClick={checkAll}>Revisar todas</button>}
        </div>
      </div>

      <div className="map-workspace">
        <div className="map-toolbar">
          <form
            className="map-search"
            role="search"
            aria-label="Buscar una ciudad"
            onSubmit={(e) => {
              e.preventDefault();
              if (cityMatches[0]) goToCity(cityMatches[0]);
            }}
          >
            <label className="sr-only" htmlFor="map-city-search">Buscar una ciudad</label>
            <input
              id="map-city-search"
              type="search"
              autoComplete="off"
              placeholder="Buscar ciudad"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape') setQuery(''); }}
              disabled={!world}
            />
            {searchTerm && (
              <div className="map-search-results">
                {cityMatches.length ? (
                  <ul>
                    {cityMatches.map((city) => (
                      <li key={city.name + city.x + city.y}>
                        <button type="button" onClick={() => goToCity(city)}>
                          {city.name}
                          {cityMatches.filter((other) => other.name === city.name).length > 1 && (
                            <small>{formatCoords(unproject(city.x, city.y))}</small>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : <p role="status">No se ha encontrado esa ciudad.</p>}
              </div>
            )}
          </form>
          <div className="map-layers" role="group" aria-label="Tipo de mapa">
            <button type="button" aria-pressed={satelliteActive} onClick={() => { setSatelliteFailed(false); setShowSatellite(true); }}>
              Satélite
            </button>
            <button type="button" aria-pressed={!satelliteActive} onClick={() => setShowSatellite(false)}>
              Cartográfico
            </button>
          </div>
        </div>
        <div className="map-box">
          {loadError ? (
            <p className="notice">No se ha podido cargar el mapa. Recarga la página.</p>
          ) : world === null ? (
            <p className="map-loading">Cargando mapa…</p>
          ) : (
            <>
              <svg
                ref={svgRef}
                className={'map' + (satelliteActive ? ' map-satellite' : '')}
                viewBox={`${x0} ${y0} ${vw} ${vh}`}
                preserveAspectRatio="none"
                role="group"
                tabIndex={0}
                aria-label={`Mapa del mundo. Pregunta ${stepIndex + 1}: ${target.question}`}
                aria-describedby="map-keyboard"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onLostPointerCapture={onPointerUp}
                onKeyDown={onMapKey}
              >
                <clipPath id={worldClip}>
                  <rect width={WORLD_W} height={WORLD_H} />
                </clipPath>
                <g clipPath={`url(#${worldClip})`} pointerEvents="none">
                  {visibleCountries.map((c) => (
                    <path key={c.name + c.d.length} d={c.d} className="map-land" style={{ strokeWidth: 0.7 * px }} />
                  ))}
                  {satelliteActive && (
                    <>
                      <image
                        href={satelliteOverview.href}
                        x={satelliteOverview.x}
                        y={satelliteOverview.y}
                        width={satelliteOverview.size}
                        height={satelliteOverview.size}
                        onError={() => setSatelliteFailed(true)}
                      />
                      {tiles.map(({ href, x, y, size }) => (
                        <image key={href} href={href} x={x} y={y} width={size} height={size} />
                      ))}
                    </>
                  )}
                </g>
                <g className="map-labels" style={{ pointerEvents: 'none' }}>
                  {labels.countries.map((c) => (
                    <text key={c.name} x={c.x} y={c.y} className="map-country-label" style={{ fontSize: 9 * px, strokeWidth: 2.5 * px }}>
                      {c.name.toUpperCase()}
                    </text>
                  ))}
                  {labels.cities.map((c) => (
                    <g key={c.name + c.x}>
                      <circle cx={c.x} cy={c.y} r={2 * px} className="map-city-dot" />
                      <text x={c.x + 4 * px} y={c.y + 3 * px} className="map-city-label" style={{ fontSize: 10 * px, strokeWidth: 2.5 * px }}>
                        {c.name}
                      </text>
                    </g>
                  ))}
                </g>
                {puzzle.targets.map((t, i) => {
                  const guess = guesses[t.id];
                  if (!guess) return null;
                  const { x, y } = project(guess);
                  const ok = results[t.id]?.ok;
                  const active = t.id === target.id;
                  return (
                    <g key={t.id} transform={`translate(${x} ${y})`} opacity={active || ok ? 1 : 0.55}>
                      <circle
                        r={pinRadius * (active ? 1.15 : 1)}
                        fill={ok ? '#2e9e5b' : PIN_COLORS[i % PIN_COLORS.length]}
                        stroke="#fff"
                        strokeWidth={2 * px}
                      />
                      <text y={pinRadius * 0.38} textAnchor="middle" fontSize={pinRadius * 1.1} fontWeight="700" fill="#fff" style={{ pointerEvents: 'none' }}>
                        {i + 1}
                      </text>
                    </g>
                  );
                })}
                <path
                  className="map-crosshair"
                  d={`M${visible.cx - 8 * px} ${visible.cy}h${16 * px}m${-8 * px} ${-8 * px}v${16 * px}`}
                  style={{ strokeWidth: 2 * px }}
                />
              </svg>
              <span className="sr-only" id="map-keyboard">Usa las flechas para moverte, más y menos para ampliar o alejar, y Enter para colocar el pin en el centro.</span>
              <div className="map-zoom">
                <button type="button" className="btn btn-round" onClick={() => zoomBy(1.7)} aria-label="Acercar el mapa">
                  +
                </button>
                <button type="button" className="btn btn-round" onClick={() => zoomBy(1 / 1.7)} aria-label="Alejar el mapa">
                  −
                </button>
                <button type="button" className="btn btn-round" onClick={() => setView(fitWorld())} aria-label="Ver el mapa completo">
                  ⌂
                </button>
              </div>
              <div className="map-attribution">
                {satelliteActive && <a href="https://nasa-gibs.github.io/gibs-api-docs/" target="_blank" rel="noreferrer">NASA GIBS</a>}
                <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a>
              </div>
            </>
          )}
        </div>

        {showSatellite && satelliteFailed && (
          <p className="map-fallback" role="status">El satélite no está disponible. Puedes seguir con el mapa cartográfico.</p>
        )}
      </div>
    </div>
  );
}
