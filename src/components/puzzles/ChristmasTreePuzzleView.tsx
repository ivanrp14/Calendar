import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ChristmasTreePuzzle } from '../../types';

const ornaments = [
  [50, 27], [38, 34], [61, 35], [47, 41], [29, 46], [70, 46],
  [58, 51], [37, 55], [77, 59], [23, 62], [51, 64], [66, 68],
] as const;
const wrapping = ['#b65358', '#65978a', '#bf875c', '#8583a0'];
type Stage = 'gifts' | 'pause' | 'hint' | 'reveal' | 'trip';

function GiftArt() {
  return <span className="christmas-parcel-art" aria-hidden="true">
    <span className="christmas-parcel-bow">✿</span>
    <span className="christmas-parcel-lid" />
    <span className="christmas-parcel-box" />
  </span>;
}

export function ChristmasTreePuzzleView({ puzzle, onSolved }: { puzzle: ChristmasTreePuzzle; onSolved: () => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [opened, setOpened] = useState<number[]>([]);
  const [message, setMessage] = useState<number | null>(null);
  const [stage, setStage] = useState<Stage>('gifts');
  const dialog = useRef<HTMLDialogElement>(null);
  const chosenGift = useRef<HTMLButtonElement | null>(null);
  const finalGift = useRef<HTMLButtonElement>(null);
  const tripHeading = useRef<HTMLHeadingElement>(null);
  const reveal = stage === 'reveal' || stage === 'trip';

  useEffect(() => {
    if (message !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [message]);

  useEffect(() => {
    if (stage !== 'pause' && stage !== 'hint') return;
    const timer = window.setTimeout(() => setStage(stage === 'pause' ? 'hint' : 'reveal'), stage === 'pause' ? 1500 : 2700);
    return () => window.clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (stage === 'reveal') finalGift.current?.focus({ preventScroll: true });
    if (stage === 'trip') tripHeading.current?.focus();
  }, [stage]);

  function openGift(index: number) {
    setOpened((previous) => previous.includes(index) ? previous : [...previous, index]);
    setSelected(null);
    setMessage(index);
  }

  function closeMessage() {
    setMessage(null);
    if (opened.length === puzzle.gifts.length) setStage('pause');
    else chosenGift.current?.focus();
  }

  return (
    <div className="christmas-finale">
      <div className="christmas-stage">
        <div className="christmas-scene" data-reveal={reveal}>
          <div className="christmas-camera">
            <div className="christmas-stars" aria-hidden="true">✦　·　✧　·　✦</div>
            <div className="christmas-floor" aria-hidden="true" />
            <button type="button" ref={finalGift} className="christmas-parcel christmas-hidden-gift"
              disabled={stage !== 'reveal'} data-open={stage === 'trip'}
              aria-label={stage === 'trip' ? 'Regalo grande abierto' : 'Abrir el regalo escondido'}
              onClick={() => setStage('trip')}><GiftArt /></button>
            <div className="christmas-tree-layer">
          <svg className="christmas-tree-art" viewBox="0 0 500 550" aria-hidden="true">
            <defs>
              <linearGradient id="final-tree" x2="1" y2="1"><stop stopColor="#527d62" /><stop offset="1" stopColor="#204f40" /></linearGradient>
            </defs>
            <path d="M226 422h48v72h-48Z" fill="#755343" />
            <path d="M250 55Q209 131 177 155l25-2Q150 226 122 241l31-1Q95 325 70 336l43-1Q70 402 48 420q202 48 404 0-22-18-65-85l43 1q-25-11-83-96l31 1q-28-15-80-88l25 2Q291 131 250 55Z" fill="url(#final-tree)" stroke="#234b3c" strokeWidth="5" strokeLinejoin="round" />
            <path d="M250 70q-7 73-48 83m48-83q8 74 48 83M145 240q38 14 75 2m51 0q35 12 77-2M95 336q73 20 150 3m24 0q71 15 137-3" fill="none" stroke="#91ae83" strokeWidth="4" opacity=".42" strokeLinecap="round" />
            <path d="M186 166q62 45 127 0M135 247q115 57 230 0M98 336q152 64 304 0" fill="none" stroke="#d6b47a" strokeWidth="3" opacity=".65" />
            {Array.from({ length: 21 }, (_, i) => {
              const row = Math.floor(i / 7);
              const x = 117 + (i % 7) * 44 + (row === 0 ? 24 : row === 1 ? 8 : 0);
              const y = 221 + row * 74 + Math.abs(3 - i % 7) * (row === 0 ? 3 : 4);
              return <circle key={i} className="christmas-light" cx={x} cy={y} r="4.5" style={{ animationDelay: i % 4 * .27 + 's' }} />;
            })}
          </svg>
              <span className="christmas-star" aria-hidden="true">★</span>
              {ornaments.map(([x, y], index) => (
                <span key={index} className="christmas-ornament" aria-hidden="true"
                  style={{ left: x + '%', top: y + '%', background: wrapping[index % wrapping.length] }}>
                  {puzzle.gifts[index]?.icon ?? '✦'}
                </span>
              ))}
            </div>
            {stage === 'gifts' && <div className="christmas-parcel-grid" aria-label="Regalos bajo el árbol">
              {puzzle.gifts.map((_, index) => {
                const wasOpened = opened.includes(index);
                return <button type="button" key={index} className="christmas-parcel"
                  data-open={wasOpened} aria-pressed={selected === index}
                  aria-label={wasOpened ? 'Volver a leer el regalo ' + (index + 1) : 'Coger el regalo ' + (index + 1)}
                  style={{ '--gift-wrap': wrapping[index % wrapping.length] } as CSSProperties}
                  onClick={(event) => {
                    chosenGift.current = event.currentTarget;
                    if (selected === index || wasOpened) openGift(index);
                    else setSelected(index);
                  }}><GiftArt /></button>;
              })}
            </div>}
          </div>
          {stage === 'hint' && <p className="christmas-discovery" role="status">Espera… parece que hay un regalo que no has visto.</p>}
        </div>
        <div className="christmas-progress" aria-live="polite">
          <span>{opened.length} de {puzzle.gifts.length} regalos abiertos</span>
        </div>
      </div>

      <div className="christmas-panel">
        {stage === 'trip' ? (
          <div className="christmas-letter">
            <p className="christmas-letter-eyebrow">Feliz Navidad, mi amor</p>
            <h3 ref={tripHeading} tabIndex={-1}>{puzzle.trip.title}</h3>
            {puzzle.trip.message.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            <button type="button" className="btn btn-primary" onClick={onSolved}>Guardar este recuerdo</button>
          </div>
        ) : stage === 'reveal' ? (
          <>
            <h3>Detrás del árbol</h3>
            <button type="button" className="btn btn-primary" onClick={() => setStage('trip')}>Abrir el regalo escondido</button>
          </>
        ) : stage === 'gifts' ? (
          <>
            <h3>{selected === null ? 'Los regalos de Nochebuena' : 'Tienes un regalo en las manos'}</h3>
            {selected === null ? <p>Coge un regalo de debajo del árbol y ábrelo para leer el mensaje.</p> :
              <button type="button" className="btn btn-primary" onClick={() => openGift(selected)}>Abrir este regalo</button>}
          </>
        ) : <p>Todos los regalos del árbol están abiertos.</p>}
      </div>

      <dialog ref={dialog} className="christmas-message" aria-labelledby="christmas-message-text" onClose={closeMessage}>
        {message !== null && <>
          <span className="christmas-message-icon" aria-hidden="true">{puzzle.gifts[message]!.icon}</span>
          <p id="christmas-message-text">{puzzle.gifts[message]!.message}</p>
          <button type="button" className="btn btn-primary" autoFocus onClick={() => dialog.current?.close()}>Cerrar mensaje</button>
        </>}
      </dialog>
    </div>
  );
}
