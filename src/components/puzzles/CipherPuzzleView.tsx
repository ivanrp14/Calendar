import { useState, type FormEvent } from 'react';
import { checkCipher } from '../../lib/puzzles';
import { caesar } from '../../lib/text';
import type { CipherPuzzle } from '../../types';

interface Props {
  puzzle: CipherPuzzle;
  onSolved: () => void;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function CipherPuzzleView({ puzzle, onSolved }: Props) {
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (checkCipher(puzzle, value)) onSolved();
    else setWrong(true);
  };

  return (
    <form className="puzzle cipher-layout" onSubmit={submit}>
      <div className="cipher-message">
        <p className="puzzle-prompt">{puzzle.prompt}</p>
        <p className="cipher-text" aria-label="Mensaje cifrado">
          {caesar(puzzle.phrase, puzzle.shift)}
        </p>
      </div>

      <section className="cipher-dict" aria-labelledby="cipher-dict-title">
        <h3 id="cipher-dict-title" className="cipher-dict-title">Diccionario</h3>
        <div className="cipher-key" aria-hidden="true">
          <span>Letra cifrada</span>
          <span>Letra original</span>
        </div>
        <div className="cipher-dict-grid">
          {LETTERS.map((cipherLetter) => {
            const plain = caesar(cipherLetter, -puzzle.shift);
            return (
              <div key={cipherLetter} className="cipher-dict-row">
                <span className="cipher-from">{cipherLetter}</span>
                <span className="cipher-arrow" aria-hidden="true">
                  →
                </span>
                <span className="cipher-to">{plain}</span>
                <span className="sr-only">
                  Si ves {cipherLetter}, escribe {plain}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="cipher-answer">
        <label className="field">
          <span className="field-label">Tu respuesta a la pregunta</span>
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setWrong(false);
            }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
            placeholder="Escribe aquí la respuesta…"
          />
        </label>
        <button type="submit" className="btn btn-primary" disabled={value.trim() === ''}>
          Comprobar
        </button>
        <p className="feedback" role="status">
          {wrong ? 'Esa no es. Sigue con el diccionario y vuelve a probar.' : ''}
        </p>
      </div>
    </form>
  );
}
