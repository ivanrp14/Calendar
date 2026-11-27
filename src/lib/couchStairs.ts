export const STAIR_PLAN = [
  '###############',
  '.....##########',
  '#....##########',
  '##...##########',
  '####...########',
  '####...########',
  '####.........##',
  '##########...##',
  '##########...##',
  '############.##',
  '##########...##',
  '##...#####....#',
  '##...........##',
  '##....#########',
  '##...##########',
  '##.############',
  '##.############',
];
export const STAIR_WIDTH = STAIR_PLAN[0]!.length;
export const STAIR_HEIGHT = STAIR_PLAN.length;
export type Point = { x: number; y: number };
export type CouchPose = Point & { direction: number };
export const COUCH_START: CouchPose = { x: 2, y: 14, direction: 1 };
export const COUCH_LENGTH = 2;
export const COUCH_CRATES = [
  { name: 'Libros', stops: [{ x: 3, y: 13 }, { x: 4, y: 13 }, { x: 5, y: 13 }] },
  { name: 'Vajilla', stops: [{ x: 11, y: 11 }, { x: 12, y: 11 }, { x: 13, y: 11 }] },
  { name: 'Mantas', stops: [{ x: 4, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 2 }, { x: 1, y: 2 }] },
] as const;
export const CRATES_START = [0, 0, 0] as const;
const HALF_LENGTH = 1.34;
const HALF_WIDTH = .34;
const walls = STAIR_PLAN.flatMap((row, y) => Array.from(row).flatMap((cell, x) => cell === '#' ? [{ x, y }] : []));

export function couchTip(pose: CouchPose, end: 0 | 1): Point {
  const angle = pose.direction * Math.PI / 2;
  return { x: pose.x + Math.round(Math.cos(angle)) * COUCH_LENGTH * end, y: pose.y + Math.round(Math.sin(angle)) * COUCH_LENGTH * end };
}

function couchFits(x: number, y: number, angle: number, crates: readonly number[]) {
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const cx = x + ux * COUCH_LENGTH / 2;
  const cy = y + uy * COUCH_LENGTH / 2;
  const halfX = Math.abs(ux) * HALF_LENGTH + Math.abs(uy) * HALF_WIDTH;
  const halfY = Math.abs(uy) * HALF_LENGTH + Math.abs(ux) * HALF_WIDTH;
  if (cx - halfX < -.5 || cx + halfX > STAIR_WIDTH - .5 || cy - halfY < -.5 || cy + halfY > STAIR_HEIGHT - .5) return false;

  // Test separation along both the sofa's axes and the axes of wall tiles.
  const tileProjection = (Math.abs(ux) + Math.abs(uy)) / 2;
  const overlaps = (obstacle: Point, half: number) => {
    const dx = obstacle.x - cx;
    const dy = obstacle.y - cy;
    const projection = tileProjection * half * 2;
    return Math.abs(dx) < halfX + half && Math.abs(dy) < halfY + half &&
      Math.abs(dx * ux + dy * uy) < HALF_LENGTH + projection &&
      Math.abs(-dx * uy + dy * ux) < HALF_WIDTH + projection;
  };

  return !walls.some((wall) => overlaps(wall, .5)) &&
    !COUCH_CRATES.some(({ stops }, index) => overlaps(stops[crates[index]!]!, .39));
}

export function slideCouch(pose: CouchPose, dx: number, dy: number, crates: readonly number[] = CRATES_START): CouchPose {
  const direction = pose.direction * Math.PI / 2;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  let result = pose;
  const stepX = Math.sign(dx);
  const stepY = Math.sign(dy);
  if (stepX && stepY) return pose;
  for (let step = 0; step < steps; step++) {
    const next = { ...result, x: result.x + stepX, y: result.y + stepY };
    if (!couchFits(next.x, next.y, direction, crates)) break;
    result = next;
  }
  return result;
}

export function pivotCouch(pose: CouchPose, end: 0 | 1, turn: -1 | 1, crates: readonly number[] = CRATES_START): CouchPose | null {
  const anchor = couchTip(pose, end);
  for (let step = 1; step <= 30; step++) {
    const angle = (pose.direction + turn * step / 30) * Math.PI / 2;
    if (!couchFits(anchor.x - Math.cos(angle) * COUCH_LENGTH * end, anchor.y - Math.sin(angle) * COUCH_LENGTH * end, angle, crates)) return null;
  }
  const direction = (pose.direction + turn + 4) % 4;
  const angle = direction * Math.PI / 2;
  return { direction, x: anchor.x - Math.round(Math.cos(angle)) * COUCH_LENGTH * end, y: anchor.y - Math.round(Math.sin(angle)) * COUCH_LENGTH * end };
}

export function shiftCouchCrate(pose: CouchPose, crates: readonly number[], index: number, target: number) {
  const start = crates[index];
  const crate = COUCH_CRATES[index];
  if (!crate || start === undefined || start === target || !crate.stops[target]) return null;
  const step = Math.sign(target - start);
  for (let stop = start + step; stop !== target + step; stop += step) {
    const next = crates.map((value, i) => index === i ? stop : value);
    if (!couchFits(pose.x, pose.y, pose.direction * Math.PI / 2, next)) return null;
  }
  return crates.map((value, i) => index === i ? target : value);
}

export function couchAtHome(pose: CouchPose) {
  const b = couchTip(pose, 1);
  return pose.y === 1 && b.y === 1 && Math.min(pose.x, b.x) === 0 && Math.max(pose.x, b.x) === 2;
}
