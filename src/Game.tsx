import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarGrid } from './components/CalendarGrid';
import { DayView } from './components/DayView';
import { HeartIcon } from './components/Decorations';
import { defaultOrnament } from './components/Ornament';
import { Showcase } from './components/Showcase';
import { DAY_COUNT, TEXTS } from './config';
import { completeDay, markHint } from './lib/progress';
import { isPlayable } from './lib/puzzles';
import { loadProgress, mergeProgress, parseProgress, saveProgress } from './lib/storage';
import { Gallery, Polaroid } from './components/Photos';
import type { CalendarDay, CalendarStatus, OrnamentId, Photo, Progress, SolveMethod } from './types';

interface Props {
  days: CalendarDay[];
  status: CalendarStatus;
  storageKey: string;
  isDemo?: boolean;
  cloudSync?: boolean;
  /** Fotos del cordel de la portada. */
  photos?: Photo[];
  coverPhoto?: Photo;
}

const MESSAGES: Record<CalendarStatus['phase'], string> = {
  before: TEXTS.welcomeMessage,
  open: TEXTS.duringMessage,
  after: TEXTS.afterMessage,
};

export function Game({ days, status, storageKey, isDemo = false, cloudSync = false, photos = [], coverPhoto }: Props) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(storageKey));
  const progressRef = useRef(progress);
  const [selected, setSelected] = useState<number | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [sync, setSync] = useState<'pending' | 'saved' | 'offline'>('pending');
  const [syncAttempt, requestSync] = useState(0);
  const calendarRef = useRef<HTMLElement>(null);
  const lastOpened = useRef<number | null>(null);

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

  const ornaments = useMemo(() => {
    const map = new Map<number, OrnamentId>();
    for (const d of days) {
      if (progress.completed[d.number] && isPlayable(d)) map.set(d.number, d.ornament ?? defaultOrnament(d.number));
    }
    return map;
  }, [days, progress]);

  const day = selected === null ? undefined : days.find((d) => d.number === selected);

  return (
    <main className="app">
      {day ? (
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
          <div className="album-cover">
            <header className="hero">
              <p className="eyebrow">{TEXTS.eyebrow}</p>
              <h1>{TEXTS.title}</h1>
              <p className="message">{MESSAGES[status.phase]}</p>
              <p className="counter">
                <HeartIcon className="counter-heart" />
                {ornaments.size} de {DAY_COUNT} luces encendidas
              </p>
            </header>
            <div className="album-scene">
              <Showcase ornaments={ornaments} />
              {coverPhoto && <div className="album-photo"><Polaroid photo={coverPhoto} /></div>}
            </div>
          </div>
          <section className="album-calendar" aria-labelledby="calendar-title" ref={calendarRef}>
            <h2 id="calendar-title">Los sobres</h2>
            <CalendarGrid days={days} status={status} progress={progress} onOpen={setSelected} />
          </section>
          <Gallery photos={photos} title={TEXTS.galleryTitle} />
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
