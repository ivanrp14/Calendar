import { parseDateInput } from '../lib/dates';
import type { DevSettings } from './devSettings';

interface Props {
  settings: DevSettings;
  onChange: (next: DevSettings) => void;
  onResetProgress: () => void;
  onExit: (() => void) | undefined;
}

const PRESETS: [string, string][] = [
  ['30 nov', '2026-11-30'],
  ['1 dic', '2026-12-01'],
  ['10 dic', '2026-12-10'],
  ['24 dic', '2026-12-24'],
  ['25 dic', '2026-12-25'],
];

export function DevPanel({ settings, onChange, onResetProgress, onExit }: Props) {
  return (
    <details className="dev-panel" open={onExit ? true : undefined}>
      <summary>Panel de desarrollo</summary>
      <label className="dev-row">
        <input
          type="checkbox"
          checked={settings.demo}
          onChange={(e) => onChange({ ...settings, demo: e.target.checked })}
        />
        Activar ejemplos demo (días 1, 3 y 24)
      </label>
      <label className="dev-row">
        Fecha simulada (Madrid)
        <input
          type="date"
          value={settings.simulatedDate ?? ''}
          onChange={(e) => {
            const value = e.target.value;
            onChange({ ...settings, simulatedDate: parseDateInput(value) ? value : null });
          }}
        />
      </label>
      <div className="dev-row dev-presets">
        {PRESETS.map(([label, value]) => (
          <button key={value} type="button" onClick={() => onChange({ ...settings, simulatedDate: value })}>
            {label}
          </button>
        ))}
        <button type="button" onClick={() => onChange({ ...settings, simulatedDate: null })}>
          Fecha real
        </button>
      </div>
      <button type="button" className="dev-reset" onClick={onResetProgress}>
        Reiniciar progreso
      </button>
      <p className="dev-hint">
        {onExit ? 'El modo de prueba guarda el progreso por separado en este navegador.' : 'Borra el progreso guardado (real y demo) y vuelve a la portada sin casillas resueltas.'}
      </p>
      {onExit && <button type="button" className="dev-reset" onClick={onExit}>Salir del modo de prueba</button>}
    </details>
  );
}
