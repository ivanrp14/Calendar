import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';

const dialLabels = ['Izquierdo', 'Central', 'Derecho'] as const;
const combination = [4, 8, 7] as const;
const digit = (turns: number) => ((turns % 10) + 10) % 10;

export function GrandmaSafePuzzleView({ onSolved }: { onSolved: () => void }) {
  const [turns, setTurns] = useState([0, 0, 0]);
  const [wrong, setWrong] = useState(false);
  const [open, setOpen] = useState(false);
  const saveButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) saveButton.current?.focus();
  }, [open]);

  function turn(index: number, step: number) {
    setTurns((previous) => previous.map((value, dial) => dial === index ? value + step : value));
    setWrong(false);
  }

  function openSafe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (open) return;
    if (turns.every((value, index) => digit(value) === combination[index])) setOpen(true);
    else setWrong(true);
  }

  return (
    <div className="safe-game">
      <aside className="safe-note" aria-labelledby="safe-note-title">
        <h3 id="safe-note-title">La nota de la Dolores</h3>
        <ol>
          <li>El dial central marca el doble que el izquierdo.</li>
          <li>El dial derecho marca tres más que el izquierdo.</li>
          <li>Las tres cifras suman diecinueve.</li>
        </ol>
      </aside>
      <form className="safe-workbench" onSubmit={openSafe}>
        <div className="safe-lockbox" data-open={open}>
          <div className="safe-compartment" aria-hidden="true">
            <div className="safe-pocket-watch"><span /></div>
          </div>
          <div className="safe-door">
            <div className="safe-handle" aria-hidden="true" />
            <div className="safe-dials" role="group" aria-label="Diales de la caja fuerte" inert={open}>
              {dialLabels.map((label, index) => (
                <div className="safe-dial" role="group" aria-labelledby={`safe-dial-${index}`} key={label}>
                  <span className="safe-dial-label" id={`safe-dial-${index}`}>{label}</span>
                  <div className="safe-wheel" style={{ '--dial-turn': `${turns[index]! * 36}deg` } as CSSProperties}>
                    <span className="safe-wheel-rim" aria-hidden="true" />
                    <output aria-label={`Cifra del dial ${label.toLowerCase()}`}>{digit(turns[index]!)}</output>
                  </div>
                  <div className="safe-dial-controls">
                    <button type="button" aria-label={`Bajar dial ${label.toLowerCase()}`} onClick={() => turn(index, -1)}>−</button>
                    <button type="button" aria-label={`Subir dial ${label.toLowerCase()}`} onClick={() => turn(index, 1)}>+</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="safe-actions">
          <p role="status" className="safe-message" data-error={wrong}>
            {open ? '¡La caja está abierta! Dentro está el reloj de oro de la abuela.' : wrong ? 'La caja sigue cerrada. Revisa las pistas y vuelve a probar.' : 'Ajusta los tres diales y prueba la combinación.'}
          </p>
          {open
            ? <button type="button" className="btn btn-primary" ref={saveButton} onClick={onSolved}>Recoger el reloj</button>
            : <button type="submit" className="btn btn-primary">Abrir la caja fuerte</button>}
        </div>
      </form>
    </div>
  );
}
