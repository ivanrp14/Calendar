import { useState } from 'react';
import type { PetAgesPuzzle } from '../../types';

function petAgesFit(lily: number, nala: number) {
  return [lily, nala].every((age) => Number.isInteger(age) && age >= 4 && age <= 99) &&
    nala - 4 === 3 * (lily - 4) && nala + 2 === 2 * (lily + 2);
}

function AgeField({ name, value, onChange }: { name: 'Lily' | 'Nala'; value: string; onChange: (value: string) => void }) {
  const [tens, units] = value.padStart(2, ' ').split('');
  return (
    <label className={'pet-ages-field pet-ages-field--' + name.toLowerCase()}>
      <span className="pet-ages-field-name">{name}</span>
      <span className="pet-ages-digits" aria-hidden="true"><b>{tens?.trim()}</b><b>{units?.trim()}</b></span>
      <input type="text" inputMode="numeric" autoComplete="off" value={value} aria-label={name + ', edad actual en meses'}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 2))} />
    </label>
  );
}

export function PetAgesPuzzleView({ puzzle, onSolved }: { puzzle: PetAgesPuzzle; onSolved: () => void }) {
  const [lily, setLily] = useState('');
  const [nala, setNala] = useState('');
  const [feedback, setFeedback] = useState('');

  return (
    <form className="pet-ages-game" onSubmit={(event) => {
      event.preventDefault();
      if (!lily || !nala) return;
      if (petAgesFit(Number(lily), Number(nala))) onSolved();
      else setFeedback('Esas edades todavía no encajan con las dos fotos. Revisa los meses y vuelve a probar.');
    }}>
      <div className="pet-ages-album">
        <img src={puzzle.illustration} alt="Álbum ilustrado con Lily, una gata, y Nala, una perra. Las casillas de la gata están a la izquierda y las de la perra a la derecha." draggable={false} />
        <span className="pet-ages-caption pet-ages-caption--past" aria-hidden="true">Hace 4 meses</span>
        <span className="pet-ages-caption pet-ages-caption--today" aria-hidden="true">Hoy</span>
        <span className="pet-ages-caption pet-ages-caption--future" aria-hidden="true">Dentro de 2 meses</span>
        <AgeField name="Lily" value={lily} onChange={(value) => { setLily(value); setFeedback(''); }} />
        <AgeField name="Nala" value={nala} onChange={(value) => { setNala(value); setFeedback(''); }} />
      </div>
      <div className="pet-ages-notes">
        <h3>Las notas del álbum</h3>
        <dl>
          <div><dt>Hace 4 meses</dt><dd>Nala tenía el triple de edad que Lily.</dd></div>
          <div><dt>Hoy</dt><dd>Anota cuántos meses tiene cada una en las casillas del álbum.</dd></div>
          <div><dt>Dentro de 2 meses</dt><dd>Nala tendrá el doble de edad que Lily.</dd></div>
        </dl>
        <button type="submit" className="btn btn-primary" disabled={!lily || !nala}>Comprobar edades</button>
        <p className="pet-ages-feedback" role="status">{feedback}</p>
      </div>
    </form>
  );
}
