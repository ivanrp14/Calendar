import { useEffect, useMemo, useState } from 'react';
import { Ambient } from './components/Decorations';
import { getDays } from './content';
import { galleryPhotos, photos } from './content/photos';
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

  const demo = import.meta.env.DEV && dev.demo;
  const simulated = import.meta.env.DEV && dev.simulatedDate ? parseDateInput(dev.simulatedDate) : null;
  const status = getCalendarStatus(simulated ?? getMadridDate(now));
  const days = useMemo(() => getDays(demo), [demo]);

  return (
    <>
      <Ambient />
      <Game
        key={`${demo ? 'demo' : 'real'}-${resetCount}`}
        days={days}
        status={status}
        storageKey={demo ? DEMO_PROGRESS_KEY : PROGRESS_KEY}
        isDemo={demo}
        cloudSync={import.meta.env.MODE === 'cloudflare'}
        photos={galleryPhotos}
        coverPhoto={photos.venecia}
      />
      {import.meta.env.DEV && (
        <DevPanel
          settings={dev}
          onChange={(next) => {
            setDev(next);
            saveDevSettings(next);
          }}
          onResetProgress={() => {
            // Borra ambas claves: sin esto, en modo real el botón no vaciaba nada.
            clearProgress(DEMO_PROGRESS_KEY);
            clearProgress(PROGRESS_KEY);
            // Remonta Game para descartar el estado en memoria (no basta con borrar localStorage).
            setResetCount((c) => c + 1);
          }}
        />
      )}
    </>
  );
}
