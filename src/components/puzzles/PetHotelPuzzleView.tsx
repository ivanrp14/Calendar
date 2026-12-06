import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import type { PetHotelPuzzle } from '../../types';
import { SheetSprite } from './SheetSprite';

const guests = {
  lily: { name: 'Lily', portrait: [476, 183, 270, 270], color: '#d6a3a0' },
  nala: { name: 'Nala', portrait: [1744, 69, 346, 346], color: '#d8b47c' },
  luka: { name: 'Luka', portrait: [67, 178, 292, 292], color: '#8bb8a9' },
  maya: { name: 'Maya', portrait: [807, 7, 326, 326], color: '#acaacb' },
  merlin: { name: 'Merlin', portrait: [1356, 25, 326, 326], color: '#90aeca' },
} as const;
type Guest = keyof typeof guests;
type Room = Guest | null;
const guestIds = Object.keys(guests) as Guest[];
const emptyRooms = (): Room[] => guestIds.map(() => null);

const rules: { text: string; check: (rooms: Room[]) => boolean }[] = [
  { text: 'Nala duerme justo a la derecha de Luka.', check: (rooms) => rooms.indexOf('nala') === rooms.indexOf('luka') + 1 },
  { text: 'Maya duerme en la habitación de al lado de Merlin.', check: (rooms) => Math.abs(rooms.indexOf('maya') - rooms.indexOf('merlin')) === 1 },
  { text: 'Merlin ha reservado en un extremo, a la derecha de Lily.', check: (rooms) => {
    const merlin = rooms.indexOf('merlin');
    return (merlin === 0 || merlin === rooms.length - 1) && merlin > rooms.indexOf('lily');
  } },
  { text: 'La habitación de Lily está entre la de Nala y la de Maya.', check: (rooms) => rooms.indexOf('nala') < rooms.indexOf('lily') && rooms.indexOf('lily') < rooms.indexOf('maya') },
];

function Portrait({ guest, src }: { guest: Guest; src: string }) {
  return (
    <span className="hotel-portrait" aria-hidden="true" style={{ '--hotel-guest-color': guests[guest].color } as CSSProperties}>
      <SheetSprite src={src} sheet={[2172, 724]} crop={guests[guest].portrait} />
    </span>
  );
}

export function PetHotelPuzzleView({ puzzle, onSolved }: { puzzle: PetHotelPuzzle; onSolved: () => void }) {
  const [rooms, setRooms] = useState<Room[]>(emptyRooms);
  const [selected, setSelected] = useState<Guest | null>(null);
  const [feedback, setFeedback] = useState('');
  const [ghost, setGhost] = useState<{ guest: Guest; x: number; y: number } | null>(null);
  const [hoveredRoom, setHoveredRoom] = useState<number | null>(null);
  const pointer = useRef<{ guest: Guest; id: number; x: number; y: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const waiting = guestIds.filter((guest) => !rooms.includes(guest));

  function place(guest: Guest, destination: number | null) {
    setRooms((previous) => {
      const from = previous.indexOf(guest);
      if (from === destination) return previous;
      const next = [...previous];
      if (from >= 0) next[from] = destination === null ? null : previous[destination]!;
      if (destination !== null) next[destination] = guest;
      return next;
    });
    setSelected(null);
    setFeedback('');
  }

  function choose(guest: Guest | null) {
    setSelected((previous) => guest === previous ? null : guest);
  }

  function handleRoom(index: number) {
    if (selected && selected !== rooms[index]) place(selected, index);
    else choose(rooms[index] ?? null);
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, guest: Guest | null) {
    if (event.button !== 0) return;
    ignoreClick.current = false;
    if (!guest) return;
    pointer.current = { guest, id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function targetAt(x: number, y: number) {
    return document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-hotel-room], [data-hotel-lobby]');
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const drag = pointer.current;
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
    drag.moved = true;
    setGhost({ guest: drag.guest, x: event.clientX, y: event.clientY });
    const target = targetAt(event.clientX, event.clientY);
    setHoveredRoom(target?.dataset.hotelRoom === undefined ? null : Number(target.dataset.hotelRoom));
  }

  function cancelDrag() {
    pointer.current = null;
    setGhost(null);
    setHoveredRoom(null);
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    const drag = pointer.current;
    if (!drag || event.pointerId !== drag.id) return;
    if (drag.moved) {
      ignoreClick.current = true;
      const target = targetAt(event.clientX, event.clientY);
      if (target?.dataset.hotelRoom !== undefined) place(drag.guest, Number(target.dataset.hotelRoom));
      else if (target?.hasAttribute('data-hotel-lobby')) place(drag.guest, null);
    }
    cancelDrag();
  }

  function guestControl(guest: Guest | null, onClick: () => void) {
    return {
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => startDrag(event, guest),
      onPointerMove: moveDrag,
      onPointerUp: endDrag,
      onPointerCancel: cancelDrag,
      onLostPointerCapture: cancelDrag,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        if (!ignoreClick.current || event.detail === 0) onClick();
        ignoreClick.current = false;
      },
    };
  }

  function checkRooms() {
    if (waiting.length) return;
    if (rules.every(({ check }) => check(rooms))) onSolved();
    else setFeedback('La distribución aún no cumple todas las condiciones. Puedes cambiar las habitaciones y volver a comprobar.');
  }

  return (
    <div className="hotel-game">
      <div className="hotel-board">
        <div className="hotel-hall" style={{ '--hotel-background': 'url("' + puzzle.background + '")' } as CSSProperties}>
          <div className="hotel-cornice" aria-hidden="true"><span>✦</span> Hotel de los Cinco <span>✦</span></div>
          <div className="hotel-rooms" aria-label="Habitaciones ordenadas de izquierda a derecha">
            {rooms.map((guest, index) => (
              <button key={index} type="button" className="hotel-door" data-hotel-room={index}
                data-occupied={!!guest} data-drop={hoveredRoom === index} data-drag-source={!!guest && ghost?.guest === guest}
                aria-pressed={!!guest && selected === guest}
                aria-label={'Habitación ' + (index + 1) + (guest ? ', ' + guests[guest].name : ', libre')}
                {...guestControl(guest, () => handleRoom(index))}>
                <span className="hotel-room-number">{index + 1}</span>
                {guest ? <><Portrait guest={guest} src={puzzle.portraits} /><span className="hotel-door-label">{guests[guest].name}</span></>
                  : <span className="hotel-door-label">Libre</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="hotel-lobby" data-hotel-lobby>
          <div className="hotel-lobby-header">
            <h3>Recepción</h3>
            <span>{waiting.length ? waiting.length + ' por alojar' : 'Todas las habitaciones ocupadas'}</span>
          </div>
          {waiting.length > 0 && <div className="hotel-guests">
            {waiting.map((guest) => (
              <button key={guest} type="button" className="hotel-guest" aria-pressed={selected === guest} data-drag-source={ghost?.guest === guest}
                {...guestControl(guest, () => choose(guest))}>
                <Portrait guest={guest} src={puzzle.portraits} /><span>{guests[guest].name}</span>
              </button>
            ))}
          </div>}
          {selected && rooms.includes(selected) && <button type="button" className="btn hotel-return" onClick={() => place(selected, null)}>
            Devolver a {guests[selected].name} a recepción
          </button>}
        </div>
      </div>

      <div className="hotel-register">
        <h3>Condiciones de la reserva</h3>
        <ul>{rules.map(({ text }) => <li key={text}>{text}</li>)}</ul>
        <p className="hotel-help">Arrastra a un huésped hasta su puerta o selecciónalo y pulsa una habitación. Si ya está ocupada, puedes intercambiar a los huéspedes.</p>
        {selected && <p className="hotel-selected" role="status">{guests[selected].name} está seleccionado. Elige una habitación.</p>}
        <div className="hotel-actions">
          <button type="button" className="btn btn-primary" disabled={waiting.length > 0} onClick={checkRooms}>Comprobar habitaciones</button>
          <button type="button" className="btn" disabled={waiting.length === guestIds.length} onClick={() => {
            setRooms(emptyRooms()); setSelected(null); setFeedback('');
          }}>Reiniciar</button>
        </div>
        <p className="hotel-feedback" role="status">{feedback}</p>
      </div>
      {ghost && createPortal(
        <span className="hotel-drag-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
          <Portrait guest={ghost.guest} src={puzzle.portraits} />
        </span>, document.body)}
    </div>
  );
}
