import { useState, type CSSProperties } from 'react';
import { SUPPLIES, SUPPLY_BAGS, SUPPLY_BAG_IDS, SUPPLY_PAIRS, checkSupplies, emptySupplies, supplyWeights, type SupplyLocation } from '../../lib/supplyPacking';

const messages = {
  missing: 'Aún quedan provisiones fuera de las mochilas.',
  fit: 'Revisa en qué mochilas cabe cada provisión.',
  medical: 'Los dos botiquines han quedado en la misma mochila.',
  unequal: 'Las mochilas todavía pesan distinto. Compáralas de dos en dos para ajustar el reparto.',
};

function Scale({ pair, weights }: { pair: typeof SUPPLY_PAIRS[number]; weights: number[] }) {
  const [left, right] = pair;
  const difference = Math.sign(weights[left]! - weights[right]!);
  const angle = difference * -11;
  const offset = -difference * 19;
  const status = difference === 0 ? 'Las dos mochilas pesan lo mismo.'
    : 'La mochila ' + SUPPLY_BAGS[difference > 0 ? left : right].name + ' pesa más.';

  return (
    <>
      <svg className="supplies-scale" viewBox="0 0 420 187" aria-hidden="true">
        <path d="M198 151l12-88 12 88h36v15h-96v-15Z" fill="#aa8c61" stroke="#5e513b" strokeWidth="4" strokeLinejoin="round" />
        <g className="supplies-beam" style={{ transform: 'rotate(' + angle + 'deg)' }}>
          <path d="M81 67h258" fill="none" stroke="#5e513b" strokeWidth="13" strokeLinecap="round" />
          <path d="M81 64h258" fill="none" stroke="#d6b97d" strokeWidth="6" strokeLinecap="round" />
        </g>
        <circle cx="210" cy="67" r="11" fill="#f1d599" stroke="#5e513b" strokeWidth="4" />
        {pair.map((bag, side) => (
          <g key={side} className="supplies-pan" style={{ transform: 'translate(' + (side === 0 ? 112 : 308) + 'px,' + (side === 0 ? -offset : offset) + 'px)' }}>
            <path d="M-30 115L0 67l30 48" fill="none" stroke="#6c604c" strokeWidth="2.5" />
            <path d="M-45 114h90q-9 17-45 17t-45-17Z" fill="#d9bb7e" stroke="#5e513b" strokeWidth="3" />
            <rect x="-21" y="87" width="42" height="28" rx="8" fill={SUPPLY_BAGS[bag].color} stroke="#3c483e" strokeWidth="2.5" />
            <path d="M-8 88v-4q8-8 16 0v4M-17 103h34" fill="none" stroke="#f0dcc0" strokeWidth="2.5" />
            <text x="0" y="149" textAnchor="middle" fill="#403a2a" fontWeight="700" fontSize="14">{SUPPLY_BAGS[bag].name}</text>
          </g>
        ))}
      </svg>
      <p className="supplies-result" role="status">{status}</p>
    </>
  );
}

export function SupplyPackingPuzzleView({ onSolved }: { onSolved: () => void }) {
  const [locations, setLocations] = useState(emptySupplies);
  const [selected, setSelected] = useState<number | null>(null);
  const [comparison, setComparison] = useState(0);
  const [notice, setNotice] = useState('');
  const weights = supplyWeights(locations);
  const pending = locations.filter((location) => location === null).length;

  function place(destination: SupplyLocation) {
    if (selected === null) return;
    const supply = SUPPLIES[selected]!;
    if (destination !== null && !supply.allowed.includes(destination)) {
      setNotice(supply.name + ' no cabe en la mochila ' + SUPPLY_BAGS[destination].name + '.');
      return;
    }
    setLocations((previous) => previous.map((location, index) => index === selected ? destination : location));
    setSelected(null);
    setNotice('');
  }

  function item(index: number) {
    const supply = SUPPLIES[index]!;
    return (
      <button type="button" key={supply.name} className="supplies-item" data-supply={index} aria-pressed={selected === index}
        aria-label={supply.name + ', ' + supply.weight + ' kilos. ' +
          (supply.allowed.length === 3 ? 'Cabe en todas las mochilas.' : 'Cabe en ' + supply.allowed.map((bag) => SUPPLY_BAGS[bag].name).join(' y ') + '.')}
        onClick={() => { setSelected(selected === index ? null : index); setNotice(''); }}>
        <span aria-hidden="true" className="supplies-item-icon">{supply.icon}</span>
        <span className="supplies-item-info"><strong>{supply.name}</strong>
          <small>{supply.weight} kg · {supply.allowed.length === 3 ? 'Cualquiera' : supply.allowed.map((bag) => SUPPLY_BAGS[bag].name).join(' / ')}</small>
        </span>
      </button>
    );
  }

  return (
    <div className="supplies-game">
      <div className="supplies-workbench">
        <section className="supplies-stock" aria-label="Provisiones sin guardar">
          <div className="supplies-stock-heading"><h3>Provisiones</h3><span>{pending} por guardar</span></div>
          <div className="supplies-items">
            {locations.flatMap((location, index) => location === null ? [item(index)] : [])}
          </div>
          {pending === 0 && <p>Todas las provisiones están guardadas.</p>}
          {selected !== null && locations[selected] !== null && <button type="button" className="btn" onClick={() => place(null)}>Sacar de la mochila</button>}
        </section>
        <div className="supplies-bags" aria-label="Mochilas">
          {SUPPLY_BAG_IDS.map((bag) => {
            const { name, color } = SUPPLY_BAGS[bag];
            return (
              <section className="supplies-bag" key={name} style={{ '--supply-bag-color': color } as CSSProperties}>
                <button type="button" className="supplies-destination" aria-label={'Guardar en mochila ' + name} data-bag={bag}
                  disabled={selected === null} onClick={() => place(bag)}>
                  <span className="supplies-bag-icon" aria-hidden="true" /> <strong>{name}</strong>
                </button>
                <div className="supplies-bag-items">
                  {locations.includes(bag) ? locations.flatMap((location, index) => location === bag ? [item(index)] : []) : <p>Vacía</p>}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <div className="supplies-side">
        <div className="supplies-balance">
          <h3>Balanza</h3>
          <div className="supplies-pairs" role="group" aria-label="Mochilas que quieres pesar">
            {SUPPLY_PAIRS.map(([left, right], index) => (
              <button key={index} type="button" aria-pressed={index === comparison} onClick={() => setComparison(index)}>
                {SUPPLY_BAGS[left].name} / {SUPPLY_BAGS[right].name}
              </button>
            ))}
          </div>
          <Scale pair={SUPPLY_PAIRS[comparison]!} weights={weights} />
        </div>
        <div className="late-puzzle-panel">
          <p>Selecciona una provisión y pulsa una mochila para guardarla. Cada ficha indica su peso y en qué mochilas cabe. Los botiquines deben viajar separados.</p>
          {selected !== null && <p className="late-puzzle-meter">{SUPPLIES[selected]!.name} seleccionado</p>}
          <div className="late-puzzle-actions">
            <button type="button" className="btn btn-primary" onClick={() => {
              const result = checkSupplies(locations);
              if (result === 'ok') onSolved();
              else setNotice(messages[result]);
            }}>Comprobar reparto</button>
            <button type="button" className="btn" disabled={pending === SUPPLIES.length} onClick={() => {
              setLocations(emptySupplies()); setSelected(null); setNotice('');
            }}>Reiniciar</button>
          </div>
          <p className="late-puzzle-notice" role="status">{notice}</p>
        </div>
      </div>
    </div>
  );
}
