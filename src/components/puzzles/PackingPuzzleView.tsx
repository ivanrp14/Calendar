import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { canPack, occupiedPacking, rotatePacking, type PackedPiece } from '../../lib/packing';
import type { PackingCell, PackingPuzzle } from '../../types';

function Shape({ cells, id, rotation = 0 }: { cells: PackingCell[]; id: string; rotation?: number }) {
  const width = Math.max(...cells.map(([x]) => x)) + 1;
  const height = Math.max(...cells.map(([, y]) => y)) + 1;
  return (
    <svg className="packing-shape" viewBox={'0 0 ' + width * 100 + ' ' + height * 100} style={{ aspectRatio: width / height }} aria-hidden="true">
      <g transform={'translate(' + width * 50 + ' ' + height * 50 + ') rotate(' + rotation * 90 + ')'}>
        <svg x={-(rotation % 2 ? height : width) * 50} y={-(rotation % 2 ? width : height) * 50}
          width={(rotation % 2 ? height : width) * 100} height={(rotation % 2 ? width : height) * 100} viewBox="0 0 300 200" preserveAspectRatio="none">
          {id === 'neceser' && <>
            <path d="M8 99 Q8 92 18 92 H151 V17 Q151 8 160 8 H210 Q219 8 219 17 V92 H280 Q292 92 292 104 V181 Q292 192 280 192 H20 Q8 192 8 180Z" fill="#c48678" stroke="#6f4944" strokeWidth="5" strokeLinejoin="round" />
            <path d="M156 50 H214 V92 H156Z" fill="#e0b2a0" stroke="#6f4944" strokeWidth="4" />
            <path d="M168 8 V2 H202 V8 M167 24 H202" fill="none" stroke="#6f4944" strokeWidth="5" strokeLinecap="round" />
            <path d="M12 113 H288" stroke="#684342" strokeWidth="5" />
            <path d="M22 105 H278" stroke="#f6d4b0" strokeWidth="3" strokeDasharray="3 5" />
            <path d="M246 111 v17" stroke="#6f4944" strokeWidth="5" />
            <circle cx="246" cy="134" r="7" fill="#edc994" stroke="#6f4944" strokeWidth="3" />
            <path d="M33 151 Q75 139 116 151 M182 166 Q228 152 269 163" fill="none" stroke="#f1c6b4" strokeWidth="4" strokeLinecap="round" opacity=".7" />
          </>}
          {id === 'camara' && <>
            <path d="M18 47 Q18 35 34 35 H73 L87 17 H136 L150 35 H267 Q283 35 283 51 V173 Q283 186 267 186 H34 Q18 186 18 173Z" fill="#637a72" stroke="#334a48" strokeWidth="6" strokeLinejoin="round" />
            <path d="M20 71 H280 V90 H20Z" fill="#b9c9b9" />
            <rect x="204" y="48" width="46" height="23" rx="5" fill="#e9d7a9" stroke="#334a48" strokeWidth="4" />
            <circle cx="143" cy="113" r="65" fill="#d2c1a6" stroke="#334a48" strokeWidth="6" />
            <circle cx="143" cy="113" r="49" fill="#344d4f" />
            <circle cx="143" cy="113" r="31" fill="#688f91" stroke="#172d32" strokeWidth="5" />
            <circle cx="132" cy="101" r="9" fill="#d7eddf" opacity=".8" />
            <path d="M229 174 H257" stroke="#d3c2a4" strokeWidth="4" strokeLinecap="round" />
          </>}
          {id === 'ropa' && <>
            <rect x="8" y="8" width="284" height="184" rx="14" fill="#b98fa5" stroke="#77596c" strokeWidth="5" />
            <path d="M10 112 Q150 129 290 112 V178 Q290 191 276 191 H24 Q10 191 10 178Z" fill="#d9b8c5" stroke="#77596c" strokeWidth="4" />
            <path d="M95 10 Q109 55 150 55 Q191 55 205 10" fill="#ecd8d9" stroke="#77596c" strokeWidth="5" />
            <path d="M27 79 Q62 96 93 84 M207 84 Q239 96 274 79 M35 152 Q67 160 99 151 M204 151 Q239 161 268 152" fill="none" stroke="#f2dce1" strokeWidth="5" strokeLinecap="round" />
            <path d="M147 57 V111" stroke="#936d81" strokeWidth="3" strokeDasharray="5 6" />
          </>}
          {id === 'cepillo' && <>
            <path d="M100 15 Q100 8 111 8 H190 Q200 8 200 18 V65 Q200 78 183 86 L174 173 Q172 191 151 192 Q130 191 128 173 L117 86 Q100 78 100 65Z" fill="#e5c084" stroke="#9a694e" strokeWidth="6" strokeLinejoin="round" />
            <path d="M111 20 H188 V60 Q188 71 177 76 H122 Q111 71 111 60Z" fill="#fff4d9" />
            <path d="M119 26 H182 M119 37 H182 M119 48 H182 M119 59 H182" stroke="#a7bdb3" strokeWidth="5" strokeLinecap="round" strokeDasharray="3 6" />
            <path d="M145 95 V174" stroke="#c98679" strokeWidth="13" strokeLinecap="round" />
            <circle cx="151" cy="181" r="4" fill="#9a694e" />
          </>}
          {id === 'cargador' && <>
            <path d="M12 12 H288 V185 Q288 192 279 192 H158 Q151 192 151 184 V98 H12Z" fill="#9a9fb6" stroke="#5f6178" strokeWidth="5" strokeLinejoin="round" />
            <rect x="25" y="25" width="102" height="59" rx="10" fill="#eee9dd" stroke="#5f6178" strokeWidth="4" />
            <path d="M45 25 V15 M63 25 V15" stroke="#d4bb8b" strokeWidth="6" strokeLinecap="round" />
            <path d="M128 53 Q233 44 228 91 Q222 111 190 108 Q166 106 169 91 M169 91 Q170 76 185 77" fill="none" stroke="#ede9e1" strokeWidth="9" strokeLinecap="round" />
            <path d="M184 77 V63 M176 63 H192" stroke="#5f6178" strokeWidth="5" strokeLinecap="round" />
            <rect x="199" y="143" width="61" height="32" rx="5" fill="#eee9dd" stroke="#5f6178" strokeWidth="4" />
            <path d="M212 153 H247 M212 162 H239" stroke="#b8a4a1" strokeWidth="3" />
          </>}
          {id === 'toalla' && <>
            <rect x="8" y="8" width="284" height="184" rx="12" fill="#8aafb6" stroke="#5d8184" strokeWidth="5" />
            <path d="M10 38 H290 V58 H10Z M10 143 H290 V163 H10Z" fill="#e3e8d9" opacity=".9" />
            <path d="M12 25 H288 M12 175 H288" stroke="#c1d7d0" strokeWidth="4" strokeDasharray="3 6" />
            <path d="M28 104 Q75 94 120 103 M171 97 Q219 106 270 96" fill="none" stroke="#b5d0c9" strokeWidth="5" strokeLinecap="round" />
          </>}
          {id === 'zapatos' && <>
            <rect x="8" y="8" width="284" height="184" rx="15" fill="#cba985" stroke="#8f6d51" strokeWidth="5" />
            <path d="M27 44 Q40 32 55 37 L72 46 Q88 50 98 42 L108 49 Q107 66 125 74 L139 82 Q147 89 141 98 Q137 104 120 104 H34 Q23 104 23 95Z" fill="#f5e8d8" stroke="#765344" strokeWidth="5" strokeLinejoin="round" />
            <path d="M155 107 Q168 95 183 100 L200 109 Q216 113 226 105 L236 112 Q235 129 253 137 L267 145 Q275 152 269 161 Q265 167 248 167 H162 Q151 167 151 158Z" fill="#f5e8d8" stroke="#765344" strokeWidth="5" strokeLinejoin="round" />
            <path d="M26 91 H143 M154 154 H271" stroke="#b98371" strokeWidth="7" />
            <path d="M57 57 L84 64 M54 68 L81 75 M185 120 L212 127 M182 131 L209 138" stroke="#b98371" strokeWidth="4" strokeLinecap="round" />
          </>}
          {id === 'pasaporte' && <>
            <rect x="12" y="14" width="276" height="172" rx="12" fill="#8b394d" stroke="#592e3a" strokeWidth="6" />
            <rect x="22" y="24" width="256" height="152" rx="5" fill="none" stroke="#e9c78e" strokeWidth="3" />
            <circle cx="150" cy="99" r="37" fill="none" stroke="#e9c78e" strokeWidth="4" />
            <path d="M113 99h74M150 62v74M128 69q-24 30 0 60M172 69q24 30 0 60" fill="none" stroke="#e9c78e" strokeWidth="3" />
            <text x="150" y="51" textAnchor="middle" fill="#f2d5a5" fontSize="16" fontWeight="bold">PASAPORTE</text>
          </>}
          {id === 'paraguas' && <>
            <path d="M18 77 Q18 57 42 57 H224 Q248 57 248 77 V123 Q248 143 224 143 H42 Q18 143 18 123Z" fill="#6d8da9" stroke="#405c73" strokeWidth="6" />
            <path d="M35 69h187M35 131h187" stroke="#b6cddb" strokeWidth="5" />
            <path d="M248 100h20q20 0 20 18t-18 18" fill="none" stroke="#795945" strokeWidth="12" strokeLinecap="round" />
            <path d="M130 57v86" stroke="#d9e3e5" strokeWidth="5" />
          </>}
        </svg>
      </g>
    </svg>
  );
}

interface Drag { id: string; pointerId: number; x: number; y: number; startX: number; startY: number; moved: boolean }

export function PackingPuzzleView({ puzzle, onSolved }: { puzzle: PackingPuzzle; onSolved: () => void }) {
  const [placements, setPlacements] = useState<PackedPiece[]>([]);
  const [rotations, setRotations] = useState<Record<string, number>>(() =>
    Object.fromEntries(puzzle.pieces.map((piece, index) => [piece.id, index % 4])));
  const [selected, setSelected] = useState<string | null>(null);
  const [ghost, setGhost] = useState<Drag | null>(null);
  const [preview, setPreview] = useState<PackedPiece | null>(null);
  const [feedback, setFeedback] = useState('');
  const boardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const ignoreClick = useRef(false);
  const completed = useRef(false);
  const full = placements.length === puzzle.pieces.length;
  const activePiece = puzzle.pieces.find((piece) => piece.id === selected);
  const activeCells = activePiece ? rotatePacking(activePiece.cells, rotations[activePiece.id] ?? 0) : [];
  const unit = (boardRef.current?.getBoundingClientRect().width ?? 360) / puzzle.columns;
  const previewCells = preview ? occupiedPacking(puzzle, preview) : [];
  const validPreview = preview ? canPack(puzzle, placements, preview) : false;

  const candidateAt = (id: string, clientX: number, clientY: number): PackedPiece | null => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect || clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null;
    const cells = rotatePacking(puzzle.pieces.find((piece) => piece.id === id)!.cells, rotations[id] ?? 0);
    const width = Math.max(...cells.map(([x]) => x)) + 1;
    const height = Math.max(...cells.map(([, y]) => y)) + 1;
    return {
      id, rotation: rotations[id] ?? 0,
      x: Math.round((clientX - rect.left) / (rect.width / puzzle.columns) - width / 2),
      y: Math.round((clientY - rect.top) / (rect.height / puzzle.rows) - height / 2),
    };
  };
  const place = (candidate: PackedPiece | null) => {
    setPreview(null);
    if (!candidate || !canPack(puzzle, placements, candidate)) {
      setFeedback('Ahí no cabe. Prueba a girar el objeto o cambiarlo de sitio.');
      return;
    }
    setPlacements([...placements.filter((entry) => entry.id !== candidate.id), candidate]);
    setSelected(null);
    setFeedback('¡Dentro! Puedes tocar un objeto de la maleta para sacarlo.');
  };
  const follow = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const next = { ...drag, x: event.clientX, y: event.clientY,
      moved: drag.moved || Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 5 };
    dragRef.current = next;
    if (next.moved) {
      setSelected(drag.id);
      setGhost(next);
      setPreview(candidateAt(drag.id, event.clientX, event.clientY));
    }
  };
  const release = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setGhost(null);
    if (drag.moved) {
      ignoreClick.current = true;
      window.setTimeout(() => { ignoreClick.current = false; }, 0);
      place(candidateAt(drag.id, event.clientX, event.clientY));
    }
  };

  return (
    <div className="packing-game" onPointerMove={follow} onPointerUp={release}
      onPointerCancel={() => { dragRef.current = null; setGhost(null); setPreview(null); }}
      onLostPointerCapture={() => { dragRef.current = null; setGhost(null); setPreview(null); }}>
      <p className="game-count" role="status">Objetos en la maleta {placements.length} de {puzzle.pieces.length}</p>
      <div className="packing-workspace">
        <div className="suitcase-shell">
          <div className="suitcase-handle" aria-hidden="true" />
          <div className="suitcase-lining">
            <div className="packing-board" ref={boardRef} role="group" aria-label="Interior de la maleta"
              style={{ gridTemplateColumns: 'repeat(' + puzzle.columns + ', 1fr)', gridTemplateRows: 'repeat(' + puzzle.rows + ', 1fr)', aspectRatio: puzzle.columns / puzzle.rows }}>
              {Array.from({ length: puzzle.columns * puzzle.rows }, (_, index) => {
                const x = index % puzzle.columns;
                const y = Math.floor(index / puzzle.columns);
                const occupied = placements.find((placement) => occupiedPacking(puzzle, placement).some(([cx, cy]) => cx === x && cy === y));
                const piece = puzzle.pieces.find((entry) => entry.id === occupied?.id);
                const hover = previewCells.some(([cx, cy]) => cx === x && cy === y);
                return <button type="button" key={index}
                  className={'packing-cell' + (piece ? ' is-packed' : '') + (hover ? validPreview ? ' is-valid' : ' is-invalid' : '')}
                  style={{ '--object-color': piece?.color ?? 'transparent' } as CSSProperties}
                  aria-label={'Fila ' + (y + 1) + ', columna ' + (x + 1) + (piece && !selected ? ', sacar ' + piece.label : ', colocar objeto')}
                  onPointerDown={(event) => {
                    if (event.button !== 0 || !piece || selected) return;
                    event.currentTarget.setPointerCapture?.(event.pointerId);
                    dragRef.current = { id: piece.id, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, moved: false };
                  }}
                  onPointerEnter={() => { if (!dragRef.current && selected) setPreview({ id: selected, x, y, rotation: rotations[selected] ?? 0 }); }}
                  onPointerLeave={() => { if (!dragRef.current) setPreview(null); }}
                  onClick={() => {
                    if (ignoreClick.current) return;
                    if (selected) place({ id: selected, x, y, rotation: rotations[selected] ?? 0 });
                    else if (piece) {
                      setPlacements(placements.filter((entry) => entry.id !== piece.id));
                      setSelected(piece.id);
                      setFeedback(piece.label + ' fuera de la maleta.');
                    }
                  }} />;
              })}
              {placements.map((placement) => {
                const piece = puzzle.pieces.find((entry) => entry.id === placement.id)!;
                const cells = rotatePacking(piece.cells, placement.rotation);
                const width = Math.max(...cells.map(([x]) => x)) + 1;
                const height = Math.max(...cells.map(([, y]) => y)) + 1;
                return <span key={piece.id} className="packing-placed-art" style={{
                  left: placement.x / puzzle.columns * 100 + '%', top: placement.y / puzzle.rows * 100 + '%',
                  width: width / puzzle.columns * 100 + '%', height: height / puzzle.rows * 100 + '%',
                }}><Shape cells={cells} id={piece.id} rotation={placement.rotation} /></span>;
              })}
            </div>
          </div>
          <div className="suitcase-buckles" aria-hidden="true"><span /><span /></div>
        </div>
        <div className="packing-controls">
          <p className="packing-selection">{activePiece ? activePiece.label : full ? 'Todo listo para el viaje' : '¿Por dónde empezamos?'}</p>
          <p className="puzzle-help">Arrastra los objetos, también los que ya están en la maleta, o selecciona uno y toca su casilla inicial. Toca un objeto guardado para sacarlo.</p>
          <button type="button" className="btn" disabled={!selected} onClick={() => {
            if (!selected) return;
            setRotations({ ...rotations, [selected]: ((rotations[selected] ?? 0) + 1) % 4 });
            setPreview(null);
          }}>Girar objeto 90°</button>
          <div className="packing-tray" role="group" aria-label="Objetos para guardar">
            {puzzle.pieces.filter((piece) => !placements.some((entry) => entry.id === piece.id)).map((piece) => (
              <button type="button" key={piece.id} aria-label={'Elegir ' + piece.label} aria-pressed={selected === piece.id}
                className={'packing-object' + (selected === piece.id ? ' is-selected' : '')}
                onDragStart={(event) => event.preventDefault()}
                onPointerDown={(event) => {
                  if (event.button !== 0) return;
                  ignoreClick.current = false;
                  setSelected(piece.id);
                  event.currentTarget.setPointerCapture?.(event.pointerId);
                  dragRef.current = { id: piece.id, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, moved: false };
                }}
                onClick={() => { if (!ignoreClick.current) setSelected(piece.id); }}>
                <Shape cells={rotatePacking(piece.cells, rotations[piece.id] ?? 0)} id={piece.id} rotation={rotations[piece.id] ?? 0} />
                <span>{piece.label}</span>
              </button>
            ))}
          </div>
          <button type="button" className="btn" disabled={!placements.length} onClick={() => {
            setPlacements([]); setSelected(null); setPreview(null); setFeedback('');
          }}>Vaciar la maleta</button>
        </div>
      </div>
      <p className="feedback" role="status">{feedback}</p>
      {full && <button type="button" className="btn btn-primary" onClick={() => {
        if (completed.current) return;
        completed.current = true;
        onSolved();
      }}>Cerrar la maleta y salir de viaje</button>}
      {ghost && activePiece && createPortal(
        <div className="packing-ghost" aria-hidden="true" style={{
          left: ghost.x, top: ghost.y,
          width: (Math.max(...activeCells.map(([x]) => x)) + 1) * unit,
        }}><Shape cells={activeCells} id={activePiece.id} rotation={rotations[activePiece.id] ?? 0} /></div>, document.body,
      )}
    </div>
  );
}
