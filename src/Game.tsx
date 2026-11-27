import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarGrid } from './components/CalendarGrid';
import { DayView } from './components/DayView';
import { HeartIcon } from './components/Decorations';
import { Rewards } from './components/Rewards';
import { DAY_COUNT, TEXTS } from './config';
import { completeDay, markHint } from './lib/progress';
import { isPlayable } from './lib/puzzles';
import { loadProgress, mergeProgress, parseProgress, saveProgress } from './lib/storage';
import { Gallery, Lightbox, Polaroid } from './components/Photos';
import type { CalendarDay, CalendarStatus, Photo, Progress, SolveMethod } from './types';

interface Props {
  days: CalendarDay[];
  status: CalendarStatus;
  storageKey: string;
  isDemo?: boolean;
  cloudSync?: boolean;
  /** Fotos del cordel de la portada. */
  photos?: Photo[];
}

const MESSAGES: Record<CalendarStatus['phase'], string> = {
  before: TEXTS.welcomeMessage,
  open: TEXTS.duringMessage,
  after: TEXTS.afterMessage,
};

export function Game({ days, status, storageKey, isDemo = false, cloudSync = false, photos = [] }: Props) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(storageKey));
  const progressRef = useRef(progress);
  const [selected, setSelected] = useState<number | null>(null);
  const [showRewards, setShowRewards] = useState(() => window.location.hash === '#premios');
  const [featuredPhoto, setFeaturedPhoto] = useState<number | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [sync, setSync] = useState<'pending' | 'saved' | 'offline'>('pending');
  const [syncAttempt, requestSync] = useState(0);
  const calendarRef = useRef<HTMLElement>(null);
  const lastOpened = useRef<number | null>(null);

  useEffect(() => {
    const onNavigate = () => {
      setShowRewards(window.location.hash === '#premios');
      setSelected(null);
    };
    window.addEventListener('hashchange', onNavigate);
    return () => window.removeEventListener('hashchange', onNavigate);
  }, []);

  useEffect(() => {
    if (selected === null && lastOpened.current !== null) {
      calendarRef.current?.querySelector<HTMLButtonElement>(`[data-day="${lastOpened.current}"]`)?.focus();
      lastOpened.current = null;
    }
  }, [selected]);

  const commitProgress = useCallback((next: Progress) => {
    if (next === progressRef.current) return;
    progressRef.current = next;
    setProgress(next);
    setSaveFailed(!saveProgress(storageKey, next));
  }, [storageKey]);

  useEffect(() => {
    if (!cloudSync) return;
    const retry = () => requestSync((attempt) => attempt + 1);
    window.addEventListener('online', retry);
    window.addEventListener('focus', retry);
    return () => {
      window.removeEventListener('online', retry);
      window.removeEventListener('focus', retry);
    };
  }, [cloudSync]);

  useEffect(() => {
    if (!cloudSync) return;
    let active = true;
    let retryTimer: number | undefined;
    setSync('pending');
    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(progress),
      keepalive: true,
    }).then(async (response) => {
      if (!response.ok || !response.headers.get('Content-Type')?.includes('application/json')) {
        throw new Error('Guardado no disponible');
      }
      const remote = parseProgress(await response.text());
      if (!active) return;
      commitProgress(mergeProgress(progressRef.current, remote));
      setSync('saved');
    }).catch(() => {
      if (!active) return;
      setSync('offline');
      retryTimer = window.setTimeout(() => requestSync((attempt) => attempt + 1), 15_000);
    });
    return () => {
      active = false;
      window.clearTimeout(retryTimer);
    };
  }, [cloudSync, progress, syncAttempt, commitProgress]);

  const update = (fn: (p: Progress) => Progress) => {
    commitProgress(fn(progressRef.current));
  };

  const lights = useMemo(() => days.filter((d) => progress.completed[d.number] && isPlayable(d)).length, [days, progress]);

  const day = selected === null ? undefined : days.find((d) => d.number === selected);

  return (
    <main className="app">
      <nav className="christmas-nav" aria-label="Navegación del calendario">
        <a href="#calendario" aria-current={!showRewards && !day ? 'page' : undefined} onClick={() => setSelected(null)}>Calendario</a>
        <a href="#premios" aria-current={showRewards ? 'page' : undefined}>Colección de premios</a>
      </nav>
      {showRewards ? <Rewards days={days} progress={progress} /> : day ? (
        <DayView
          day={day}
          status={status}
          completed={progress.completed[day.number]}
          hinted={progress.hinted.includes(day.number)}
          isDemo={isDemo}
          onComplete={(method: SolveMethod) => update((p) => completeDay(p, day, method, status))}
          onHint={() => update((p) => markHint(p, day))}
          onClose={() => {
            lastOpened.current = day.number;
            setSelected(null);
          }}
        />
      ) : (
        <>
          <div id="calendario" className="album-cover">
            <header className="hero">
              <p className="eyebrow">{TEXTS.eyebrow}</p>
              <h1>{TEXTS.title}</h1>
              <p className="message">{MESSAGES[status.phase]}</p>
              <p className="counter">
                <HeartIcon className="counter-heart" />
                {lights} de {DAY_COUNT} luces encendidas
              </p>
            </header>
            {photos.length > 0 && <div className="cover-photos">
              {photos.slice(0, 3).map((photo, index) => (
                <Polaroid key={photo.src} photo={photo} onOpen={() => setFeaturedPhoto(index)} />
              ))}
            </div>}
            <div className="paris-lights" aria-hidden="true">
              {Array.from({ length: DAY_COUNT }, (_, index) => <span key={index} className={index < lights ? 'is-lit' : undefined} />)}
            </div>
          </div>
          <section className="album-calendar" aria-labelledby="calendar-title" ref={calendarRef}>
            <h2 id="calendar-title">Los sobres</h2>
            <CalendarGrid days={days} status={status} progress={progress} onOpen={setSelected} />
          </section>
          <div className="home-memories"><Gallery photos={photos} title={TEXTS.galleryTitle} /></div>
          {featuredPhoto !== null && <Lightbox photos={photos} index={featuredPhoto} onChange={setFeaturedPhoto} onClose={() => setFeaturedPhoto(null)} />}
        </>
      )}
      {cloudSync && sync === 'offline' && (
        <p className="notice" role="status">
          {saveFailed
            ? 'No se ha podido guardar el avance. Mantén abierta la página mientras se vuelve a intentar.'
            : 'El avance está guardado en este navegador. Se volverá a intentar sincronizar.'}
        </p>
      )}
      {cloudSync && sync === 'saved' && <p className="cloud-saved" role="status">Progreso sincronizado</p>}
      {saveFailed && !cloudSync && (
        <p className="notice" role="status">
          Este navegador no permite guardar el progreso: podrás seguir jugando, pero se perderá al cerrar la página.
        </p>
      )}
    </main>
  );
}
