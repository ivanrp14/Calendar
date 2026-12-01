import { RewardLetter } from './RewardLetter';
import { hasReward } from '../lib/puzzles';
import type { CalendarDay, Progress, Reward } from '../types';
import { Ornament } from './Ornament';

export function RewardDetails({ reward }: { reward: Reward }) {
  return (
    <>
      {reward.image && <img className="reward-image" src={reward.image} alt="" loading="lazy" />}
      {reward.icon && <span className="reward-icon" aria-hidden="true">{reward.icon}</span>}
      <p className="reward-title">{reward.title}</p>
      <p>{reward.description}</p>
      {reward.letter && <RewardLetter letter={reward.letter} />}
    </>
  );
}

export function Rewards({ days, progress }: { days: CalendarDay[]; progress: Progress }) {
  const earned = days.filter((day) => progress.completed[day.number]).length;

  return (
    <section id="premios" className="reward-collection" aria-labelledby="rewards-title">
      <header>
        <h1 id="rewards-title">Colección de premios</h1>
        <p>{earned} de {days.length} regalos desbloqueados</p>
      </header>
      <ol className="reward-grid">
        {days.map((day) => {
          const unlocked = Boolean(progress.completed[day.number]);
          const reward = unlocked && hasReward(day) ? day.reward : undefined;
          return (
            <li key={day.number} className={`reward-card${unlocked ? ' is-unlocked' : ''}`}>
              <h2>Día {day.number}</h2>
              {reward ? <RewardDetails reward={reward} /> : (
                <>
                  <svg className="reward-gift" viewBox="-10 -10 20 20" aria-hidden="true"><Ornament id="gift" /></svg>
                  <p>{unlocked ? 'Premio desbloqueado · Por anunciar' : 'Regalo cerrado'}</p>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
