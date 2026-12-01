import { useId, useRef } from 'react';
import { HeartIcon } from './Decorations';
import type { Reward } from '../types';
import './RewardLetter.css';

export function RewardLetter({ letter }: { letter: NonNullable<Reward['letter']> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const envelope = useRef<HTMLButtonElement>(null);
  const headingId = useId();

  return (
    <>
      <button ref={envelope} type="button" className="letter-envelope" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <span className="letter-envelope-art" aria-hidden="true">
          <span className="letter-wax"><HeartIcon /></span>
        </span>
        Abrir carta
      </button>
      <dialog ref={dialog} className="reward-letter-dialog" aria-labelledby={headingId} onClose={() => envelope.current?.focus()}>
        <div className="reward-letter-layout">
          <button type="button" className="reward-letter-close" aria-label="Cerrar carta" onClick={() => dialog.current?.close()}>×</button>
          <div className="reward-letter-paper">
            <h2 id={headingId}>{letter.greeting}</h2>
            {letter.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <p className="reward-letter-signature">{letter.signature}</p>
          </div>
          <div className="letter-opening" aria-hidden="true">
            <span className="letter-opening-sheet" />
            <span className="letter-opening-pocket" />
            <span className="letter-opening-flap"><span className="letter-wax"><HeartIcon /></span></span>
          </div>
        </div>
      </dialog>
    </>
  );
}
