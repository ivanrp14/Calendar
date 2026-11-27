import { useEffect, useMemo, useState } from 'react';
import { Ambient } from './components/Decorations';
import { getDays } from './content';
import { galleryPhotos } from './content/photos';
import { DevPanel } from './dev/DevPanel';
import { DEFAULT_DEV_SETTINGS, loadDevSettings, saveDevSettings, type DevSettings } from './dev/devSettings';
import { Game } from './Game';
import { getCalendarStatus, getMadridDate, parseDateInput } from './lib/dates';
import { clearProgress, DEMO_PROGRESS_KEY, PROGRESS_KEY } from './lib/storage';

/** Instante actual, refrescado para que las casillas se abran a medianoche sin recargar. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, 30_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return now;
}

export function App() {
  const now = useNow();
  // Solo en desarrollo se leen ajustes; en producción siempre son los de por defecto.
  const [dev, setDev] = useState<DevSettings>(() =>
    import.meta.env.DEV ? loadDevSettings() : DEFAULT_DEV_SETTINGS,
  );
  const [resetCount, setResetCount] = useState(0);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (import.meta.env.DEV) return;
    const togglePreview = (event: KeyboardEvent) => {
      const target = event.target;
      if (event.repeat || !event.shiftKey || !event.altKey || event.ctrlKey || event.metaKey || event.code !== 'KeyD' ||
        (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]'))) return;
      event.preventDefault();
      setPreview((active) => !active);
    };
    window.addEventListener('keydown', togglePreview);
    return () => window.removeEventListener('keydown', togglePreview);
  }, []);

  const toolsEnabled = import.meta.env.DEV || preview;
  const demo = toolsEnabled && dev.demo;
  const storageKey = preview
    ? `${DEMO_PROGRESS_KEY}:preview:${demo ? 'demo' : 'calendar'}`
    : demo ? DEMO_PROGRESS_KEY : PROGRESS_KEY;
  const simulated = toolsEnabled && dev.simulatedDate ? parseDateInput(dev.simulatedDate) : null;
  const status = getCalendarStatus(simulated ?? getMadridDate(now));
  const days = useMemo(() => getDays(demo), [demo]);

  return (
    <>
      <Ambient />
      <Game
        key={`${storageKey}-${resetCount}`}
        days={days}
        status={status}
        storageKey={storageKey}
        isDemo={demo}
        cloudSync={!preview && import.meta.env.MODE === 'cloudflare'}
        photos={galleryPhotos}
      />
      {toolsEnabled && (
        <DevPanel
          settings={dev}
          onExit={preview ? () => setPreview(false) : undefined}
          onChange={(next) => {
            setDev(next);
            if (import.meta.env.DEV) saveDevSettings(next);
          }}
          onResetProgress={() => {
            if (preview) {
              clearProgress(storageKey);
            } else {
              clearProgress(DEMO_PROGRESS_KEY);
              clearProgress(PROGRESS_KEY);
            }
            setResetCount((c) => c + 1);
          }}
        />
      )}
    </>
  );
}
