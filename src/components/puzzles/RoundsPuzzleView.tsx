import { useState } from 'react';
import type { QuizPuzzle, TextRoundsPuzzle } from '../../types';
import { ChoosePuzzleView } from './ChoosePuzzleView';
import { matchesAnswer } from '../../lib/text';

export function RoundsPuzzleView({ puzzle, onSolved }: { puzzle: QuizPuzzle | TextRoundsPuzzle; onSolved: () => void }) {
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(false);
  const next = () => {
    if (round + 1 === puzzle.rounds.length) onSolved();
    else {
      setRound(round + 1);
      setAnswer('');
      setWrong(false);
    }
  };

  return (
    <div className="rounds-game">
      <p className="game-count">Reto {round + 1} de {puzzle.rounds.length}</p>
      {puzzle.type === 'quiz' ? (
        <>
          {puzzle.rounds[round]!.photo && (
            <div className="quiz-photo-frame">
              <img src={puzzle.rounds[round]!.photo!.src} alt={puzzle.rounds[round]!.zoom ? 'Detalle de una foto' : puzzle.rounds[round]!.photo!.alt}
                draggable={false} style={{ transform: 'scale(' + (puzzle.rounds[round]!.zoom ?? 1) + ')' }} />
            </div>
          )}
          <ChoosePuzzleView key={round} puzzle={puzzle.rounds[round]!} onSolved={next} />
        </>
      ) : (
        <form onSubmit={(event) => {
          event.preventDefault();
          if (matchesAnswer(answer, puzzle.rounds[round]!.answers)) next();
          else setWrong(true);
        }}>
          <label className="field">
            <span className="puzzle-prompt">{puzzle.rounds[round]!.question}</span>
            <input value={answer} onChange={(event) => { setAnswer(event.target.value); setWrong(false); }}
              autoComplete="off" placeholder="Tu respuesta" />
          </label>
          <button type="submit" className="btn btn-primary" disabled={!answer.trim()}>Comprobar</button>
          <p role="status" className="feedback">{wrong ? 'Prueba otra respuesta.' : ''}</p>
        </form>
      )}
    </div>
  );
}
