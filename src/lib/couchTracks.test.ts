import { expect, it } from 'vitest';
import { COUCH_LEVELS, COUCH_SIDINGS, COUCH_TRACKS_START, couchAssembled, runCouchTrackMove, type TrackMove } from './couchTracks';

it('el recorrido más corto usa 31 maniobras y respeta el orden, la orientación y los huecos de espera', () => {
  const actions: TrackMove[] = [
    ...COUCH_LEVELS.map((_, level): TrackMove => ({ kind: 'lift', level })),
    ...COUCH_SIDINGS.map((_, siding): TrackMove => ({ kind: 'transfer', siding })),
    { kind: 'pivot' },
  ];
  const key = (state: typeof COUCH_TRACKS_START) => [state.level, state.load, ...state.sidings.map((siding) => siding.join(','))].join('|');
  const queue = [{ state: COUCH_TRACKS_START, moves: 0 }];
  const seen = new Set([key(COUCH_TRACKS_START)]);
  let minimum: number | undefined;
  for (const { state, moves } of queue) {
    if (couchAssembled(state)) {
      minimum = moves;
      break;
    }
    for (const action of actions) {
      const next = runCouchTrackMove(state, action);
      const id = key(next);
      if (seen.has(id)) continue;
      seen.add(id);
      queue.push({ state: next, moves: moves + 1 });
    }
  }
  expect(minimum).toBe(31);
  expect(runCouchTrackMove(COUCH_TRACKS_START, { kind: 'transfer', siding: 1 })).toBe(COUCH_TRACKS_START);
});
