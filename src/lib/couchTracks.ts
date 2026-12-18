export const COUCH_LEVELS = ['Entrada', 'Rellano', 'Salón'] as const;
export const COUCH_SIDINGS = [
  { name: 'Entrada', level: 0, side: 'left', capacity: 4 },
  { name: 'Apartadero largo', level: 1, side: 'left', capacity: 2 },
  { name: 'Apartadero corto', level: 1, side: 'right', capacity: 1 },
  { name: 'Montaje del sofá', level: 2, side: 'right', capacity: 4 },
] as const;

export type CouchTracksState = {
  level: number;
  load: number;
  sidings: readonly (readonly number[])[];
};

export const COUCH_TRACKS_START: CouchTracksState = {
  level: 0, load: 0, sidings: [[3, 2, -1, -4], [], [], []],
};
export const COUCH_ASSEMBLY = [-1, 2, 3, -4] as const;
export const COUCH_ASSEMBLY_SIDING = 3;

export type TrackMove = { kind: 'lift'; level: number } | { kind: 'transfer'; siding: number } | { kind: 'pivot' };

export function couchModuleCanPivot(module: number) {
  return Math.abs(module) === 1 || Math.abs(module) === 4;
}

export function runCouchTrackMove(state: CouchTracksState, move: TrackMove): CouchTracksState {
  if (move.kind === 'lift') {
    return state.level === move.level || !Number.isInteger(move.level) || !COUCH_LEVELS[move.level] ? state : { ...state, level: move.level };
  }
  if (move.kind === 'pivot') return couchModuleCanPivot(state.load) ? { ...state, load: -state.load } : state;

  const track = COUCH_SIDINGS[move.siding];
  const queue = state.sidings[move.siding];
  if (!track || !queue || state.level !== track.level) return state;
  const replace = (items: readonly number[]) => state.sidings.map((side, index) => index === move.siding ? items : side);
  if (state.load) {
    if (queue.length >= track.capacity) return state;
    return { ...state, load: 0, sidings: replace([state.load, ...queue]) };
  }
  if (!queue.length) return state;
  return { ...state, load: queue[0]!, sidings: replace(queue.slice(1)) };
}

export function couchAssembled(state: CouchTracksState) {
  return COUCH_ASSEMBLY.every((module, index) => state.sidings[COUCH_ASSEMBLY_SIDING]?.[index] === module);
}
