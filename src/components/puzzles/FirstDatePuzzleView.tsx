import { useState, type CSSProperties } from 'react';
import {
  AGENDA, AGENDA_END, AGENDA_START, START_TIMES, firstDatePlan, formatAgendaTime, isFirstDateSlot, type Slot,
} from '../../lib/firstDate';

type Person = 'ivan' | 'partner';
const ticks = [540, 720, 900, 1080, 1260];
const showSlot = ({ from, to }: Slot) => formatAgendaTime(from) + '–' + formatAgendaTime(to);
const scale = (time: number) => (time - AGENDA_START) * 100 / (AGENDA_END - AGENDA_START) + '%';

function timelineStyle(slot: Slot): CSSProperties {
  const from = Math.max(slot.from, AGENDA_START);
  const to = Math.min(slot.to, AGENDA_END);
  return { left: scale(from), width: scale(AGENDA_START + Math.max(0, to - from)) };
}

function AgendaCard({ person, dayIndex, onDayChange, plan }: {
  person: Person;
  dayIndex: number;
  onDayChange: (day: number) => void;
  plan: Slot | undefined;
}) {
  const day = AGENDA[dayIndex]!;
  const title = person === 'ivan' ? 'Agenda de Iván' : 'Tu agenda';

  return (
    <section className="first-date-agenda" data-person={person} aria-label={title}>
      <h3>{title}</h3>
      <div className="first-date-scale" aria-hidden="true">
        {ticks.map((tick) => <span key={tick} style={{ left: scale(tick) }}>{formatAgendaTime(tick)}</span>)}
      </div>
      <div className="first-date-week">
        {AGENDA.map((entry, index) => (
          <button key={entry.label} type="button" className="first-date-row" aria-pressed={index === dayIndex}
            aria-label={entry.label + ', ' + title} onClick={() => onDayChange(index)}>
            <span>{entry.short}</span>
            <span className="first-date-track" aria-hidden="true">
              {entry[person].map((event) => <i key={event.label} className="first-date-event" data-exam={!!event.exam}
                style={timelineStyle(event)} title={event.label + ' · ' + showSlot(event)} />)}
              {plan && dayIndex === index && <i className="first-date-preview" style={timelineStyle(plan)} />}
            </span>
          </button>
        ))}
      </div>
      <div className="first-date-day-detail">
        <h4>{day.label}</h4>
        <ul>
          {day[person].map((event) => <li key={event.label}><span>{showSlot(event)}</span><span>{event.label}</span></li>)}
        </ul>
      </div>
    </section>
  );
}

export function FirstDatePuzzleView({ onSolved }: { onSolved: () => void }) {
  const [dayIndex, setDayIndex] = useState(0);
  const [time, setTime] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const day = AGENDA[dayIndex]!;
  const plan = time === null ? null : firstDatePlan(time);

  function selectDay(index: number) {
    setDayIndex(index);
    setFeedback('');
  }

  function confirm() {
    if (time === null) return;
    if (isFirstDateSlot(dayIndex, time)) onSolved();
    else setFeedback('Esa cita no encaja con todas las condiciones. Revisa los horarios y prueba otra franja.');
  }

  return (
    <div className="first-date-game">
      <div className="first-date-notes">
        <ul>
          <li>La cita dura <strong>tres horas</strong>. Solo puede empezar a la hora en punto o a y media.</li>
          <li>Los dos tenéis que haber terminado vuestro último examen antes de salir de casa.</li>
          <li>Tú tardas <strong>30 min</strong> en llegar. Iván tarda <strong>20 min</strong> hasta la floristería, necesita <strong>15 min</strong> para comprar con la tienda abierta y tarda <strong>25 min</strong> más hasta la cita.</li>
          <li>Reservad también <strong>30 min</strong> de vuelta para cada uno.</li>
        </ul>
      </div>

      <p className="first-date-instruction">Pulsa un día en cualquiera de las agendas para ver los compromisos de ambos.</p>
      <div className="first-date-agendas">
        <AgendaCard person="ivan" dayIndex={dayIndex} onDayChange={selectDay} plan={plan?.ivan} />
        <AgendaCard person="partner" dayIndex={dayIndex} onDayChange={selectDay} plan={plan?.partner} />
      </div>
      <div className="first-date-legend">
        <span><i aria-hidden="true" />Ocupado</span>
        <span><i aria-hidden="true" />Examen</span>
        {plan && <span><i aria-hidden="true" />Tiempo que reservas para la cita y los trayectos</span>}
      </div>

      <div className="first-date-choice">
        <div className="first-date-florist">
          <h3>Floristería</h3>
          <dl>
            <div><dt>Lunes a miércoles</dt><dd>{showSlot(AGENDA[0]!.florist[0]!)}</dd></div>
            {AGENDA.slice(3).map((entry, index) => (
              <div key={entry.label} data-selected={dayIndex === index + 3}>
                <dt>{entry.label}</dt><dd>{entry.florist.length ? entry.florist.map(showSlot).join(' · ') : 'Cerrado'}</dd>
              </div>
            ))}
          </dl>
        </div>
        <form className="first-date-form" onSubmit={(event) => { event.preventDefault(); confirm(); }}>
          <h3>Proponer la cita</h3>
          <div className="first-date-fields">
            <label>Día
              <select value={dayIndex} onChange={(event) => selectDay(Number(event.target.value))}>
                {AGENDA.map((entry, index) => <option key={entry.label} value={index}>{entry.label}</option>)}
              </select>
            </label>
            <label>Hora de inicio
              <select value={time ?? ''} onChange={(event) => {
                setTime(event.target.value === '' ? null : Number(event.target.value)); setFeedback('');
              }}>
                <option value="">Elige una hora</option>
                {START_TIMES.map((start) => <option key={start} value={start}>{formatAgendaTime(start)}</option>)}
              </select>
            </label>
          </div>
          {plan && time !== null && <p className="first-date-plan">
            Cita el {day.label.toLowerCase()} de <strong>{showSlot({ from: time, to: plan.finish })}</strong> · Flores de <strong>{showSlot(plan.florist)}</strong>.
          </p>}
          <button type="submit" className="btn btn-primary" disabled={time === null}>Comprobar la cita</button>
          <p className="first-date-feedback" role="status">{feedback}</p>
        </form>
      </div>
    </div>
  );
}
