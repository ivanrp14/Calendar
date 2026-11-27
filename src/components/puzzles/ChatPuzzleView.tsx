import { useEffect, useMemo, useRef, useState } from 'react';
import { shuffleDifferent } from '../../lib/puzzles';
import type { ChatPuzzle } from '../../types';

export function ChatPuzzleView({ puzzle, seed, onSolved }: { puzzle: ChatPuzzle; seed: number; onSolved: () => void }) {
  const [count, setCount] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const completed = useRef(false);
  const shuffled = useMemo(() => shuffleDifferent(puzzle.messages, seed), [puzzle.messages, seed]);
  const placedIds = new Set(puzzle.messages.slice(0, count).map((message) => message.id));
  const finished = count === puzzle.messages.length;

  useEffect(() => {
    const scroll = scrollRef.current;
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
  }, [count]);

  return (
    <div className="chat-game">
      <p className="game-count" role="status">Mensajes recuperados {count} de {puzzle.messages.length}</p>
      <div className="chat-workspace">
        <section className="chat-letter" aria-label="Nuestra primera conversación">
          <header className="chat-letter-header">
            <span>Iván y tú</span>
            <time>{puzzle.date}</time>
          </header>
          <div className="chat-scroll" ref={scrollRef} tabIndex={0} aria-label="Mensajes reconstruidos">
            <div className="chat-story">
              <div className="chat-story-photo">
                <img src={puzzle.storyImage} alt="La historia con el ramo de tulipanes que inició la conversación" draggable={false} />
              </div>
              <p>Una respuesta a tu historia…</p>
            </div>
            <ol className="chat-messages" aria-live="polite" aria-relevant="additions">
              {puzzle.messages.slice(0, count).map((message) => (
                <li key={message.id} className={'chat-message chat-message--' + message.sender}>
                  <span className="chat-sender">{message.sender === 'ivan' ? 'Iván' : 'Tú'}</span>
                  {message.replyTo && <blockquote>{puzzle.messages.find((entry) => entry.id === message.replyTo)?.text}</blockquote>}
                  <p>{message.text}</p>
                </li>
              ))}
            </ol>
            {count === 0 && <p className="chat-empty">¿Cómo empezó la conversación?</p>}
            {finished && <p className="chat-ending">Y así empezó todo.</p>}
          </div>
        </section>
        <section className="chat-choices" aria-labelledby="chat-choice-heading">
          <h3 id="chat-choice-heading">{finished ? 'Nuestro primer chat, recuperado' : '¿Qué mensaje venía ahora?'}</h3>
          <div className="chat-options">
            {shuffled.filter((message) => !placedIds.has(message.id)).map((message) => (
              <button key={message.id} type="button"
                aria-label={(message.sender === 'ivan' ? 'Iván ' : 'Tú ') + message.text}
                className={'chat-option' + (wrong === message.id ? ' is-wrong' : '')}
                onClick={() => {
                  if (message.id === puzzle.messages[count]?.id) {
                    setCount(count + 1);
                    setWrong(null);
                  } else setWrong(message.id);
                }}>
                <span className="chat-sender">{message.sender === 'ivan' ? 'Iván' : 'Tú'}</span>
                <span>{message.text}</span>
              </button>
            ))}
          </div>
          <p className="feedback" role="status">{wrong ? 'Ese mensaje iba en otro momento. Prueba con otro.' : ''}</p>
          {finished && <button type="button" className="btn btn-primary" onClick={() => {
            if (completed.current) return;
            completed.current = true;
            onSolved();
          }}>Guardar nuestra conversación</button>}
        </section>
      </div>
    </div>
  );
}
