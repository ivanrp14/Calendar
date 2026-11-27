import { useEffect, useState } from 'react';
import type { HangmanPuzzle } from '../../types';

interface Props {
  puzzle: HangmanPuzzle;
  onSolved: () => void;
}

const alphabet = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

export function HangmanPuzzleView({ puzzle, onSolved }: Props) {
  const [round, setRound] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const word = puzzle.words[round]!;
  const mistakes = guessed.filter((letter) => !word.includes(letter)).length;
  const won = [...word].every((letter) => guessed.includes(letter));
  const lost = mistakes >= 6;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || won || lost) return;
      const letter = event.key.toUpperCase();
      if (alphabet.includes(letter)) {
        event.preventDefault();
        setGuessed((previous) => previous.includes(letter) ? previous : [...previous, letter]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [won, lost]);

  const next = () => {
    if (round === puzzle.words.length - 1) onSolved();
    else {
      setRound(round + 1);
      setGuessed([]);
    }
  };

  return (
    <div className="hangman-game">
      <p className="game-count">Palabra {round + 1} de {puzzle.words.length} · Fallos {mistakes} de 6</p>
      <svg className="hangman-drawing" viewBox="0 0 200 160" role="img" aria-label={mistakes + ' fallos'}>
        <path d="M20 150H130M50 150V10H130V30" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        {mistakes >= 1 && <circle cx="130" cy="45" r="15" fill="none" stroke="currentColor" strokeWidth="3" />}
        {mistakes >= 2 && <path d="M130 60V105" stroke="currentColor" strokeWidth="3" />}
        {mistakes >= 3 && <path d="M130 70L108 88" stroke="currentColor" strokeWidth="3" />}
        {mistakes >= 4 && <path d="M130 70L152 88" stroke="currentColor" strokeWidth="3" />}
        {mistakes >= 5 && <path d="M130 105L110 132" stroke="currentColor" strokeWidth="3" />}
        {mistakes >= 6 && <path d="M130 105L150 132" stroke="currentColor" strokeWidth="3" />}
      </svg>
      <div className="hangman-word" aria-label="Palabra por descubrir" aria-live="polite">
        {[...word].map((letter, index) => <span key={index}>{guessed.includes(letter) ? letter : <span className="sr-only">Letra oculta</span>}</span>)}
      </div>
      <div className="hangman-keys" role="group" aria-label="Elige una letra">
        {alphabet.map((letter) => (
          <button
            key={letter}
            type="button"
            className={'hangman-key' + (guessed.includes(letter) ? (word.includes(letter) ? ' is-correct' : ' is-wrong') : '')}
            disabled={guessed.includes(letter) || won || lost}
            onClick={() => setGuessed([...guessed, letter])}
            aria-label={'Letra ' + letter}
          >{letter}</button>
        ))}
      </div>
      <p className="feedback" role="status">{won ? '¡La tienes!' : lost ? 'Se acabaron los intentos. Puedes probar otra vez.' : ''}</p>
      {lost && <button type="button" className="btn" onClick={() => setGuessed([])}>Volver a intentarlo</button>}
      {won && <button type="button" className="btn btn-primary" onClick={next}>{round === puzzle.words.length - 1 ? 'Terminar' : 'Siguiente palabra'}</button>}
    </div>
  );
}
