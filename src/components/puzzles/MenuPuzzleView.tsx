import { useState } from 'react';
import type { MenuPuzzle } from '../../types';

export function MenuPuzzleView({ puzzle, onSolved }: { puzzle: MenuPuzzle; onSolved: () => void }) {
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const ready = puzzle.courses.every((course) => choices[course.id]);

  const check = () => {
    if (puzzle.courses.every((course) => choices[course.id] === course.correctId)) onSolved();
    else setChecked(true);
  };

  return (
    <div className="menu-game">
      <div className="menu-courses">
        {puzzle.courses.map((course) => (
          <fieldset className="menu-course" key={course.id}>
            <legend>{course.title}</legend>
            {course.options.map((option) => (
              <label className={'menu-option' + (choices[course.id] === option.id ? ' is-selected' : '')} key={option.id}>
                <input type="radio" name={course.id} value={option.id} checked={choices[course.id] === option.id} onChange={() => {
                  setChoices({ ...choices, [course.id]: option.id });
                  setChecked(false);
                }} />
                <span>{option.label}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <button type="button" className="btn btn-primary" disabled={!ready} onClick={check}>Servir el menú</button>
      <p className="feedback" role="status">{checked ? 'Hay algo que cambiaría en ese menú. Prueba otra combinación.' : ''}</p>
    </div>
  );
}
