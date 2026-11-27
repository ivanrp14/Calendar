export const SIZE = 1024;
export const STEP = 1 / 120;
const GRAVITY = 895;
const RADIUS = 9;
const FLOOR = 952;
export const START = { x: 524, y: 242 };
export const CUP_Y = 883;
export const CUP_RANGE = { min: 685, max: 970 };
export const ANGLES = [-32, -24, -16, -8, 0, 8, 16, 24, 32];

export type RampId = 'red' | 'blue';
export type Point = { x: number; y: number };
export type Ramp = Point & { angle: number };
export interface MachineConfig {
  red: Ramp;
  blue: Ramp;
  cupX: number;
}
export const RAMPS = {
  red: { width: 192, minX: 430, maxX: 600, minY: 390, maxY: 530 },
  blue: { width: 202, minX: 560, maxX: 740, minY: 566, maxY: 700 },
};
export const INITIAL_MACHINE: MachineConfig = {
  red: { x: 510, y: 470, angle: -8 },
  blue: { x: 700, y: 623, angle: -8 },
  cupX: 850,
};

type Contact = RampId | 'cup' | 'floor';
type Frame = Point & { angle: number; contact?: Contact };
export type Attempt = { frames: Frame[]; success: boolean; contacts: Contact[]; cupLanding: Point | null };

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function runMachine(machine: MachineConfig): Attempt {
  const rails = (['red', 'blue'] as const).map((id) => {
    const ramp = machine[id];
    const radians = ramp.angle * Math.PI / 180;
    return { ...ramp, id, half: RAMPS[id].width / 2, dx: Math.cos(radians), dy: Math.sin(radians) };
  });

  let position = { ...START };
  let velocity = { x: 0, y: 0 };
  let angle = -28;
  let spin = 45;
  let sliding: { rail: typeof rails[number]; along: number; speed: number } | undefined;
  const frames: Frame[] = [{ ...position, angle }];
  const contacts: Contact[] = [];
  let cupLanding: Point | null = null;
  let success = false;

  for (let tick = 0; tick < 780; tick++) {
    let contact: Contact | undefined;
    if (sliding) {
      const { rail } = sliding;
      sliding.speed = (sliding.speed + GRAVITY * rail.dy * STEP) * (1 - 0.55 * STEP);
      sliding.along += sliding.speed * STEP;
      position = {
        x: rail.x + rail.dx * sliding.along + rail.dy * RADIUS,
        y: rail.y + rail.dy * sliding.along - rail.dx * RADIUS,
      };
      angle += (90 + rail.angle - angle) * 0.15;
      if (Math.abs(sliding.along) >= rail.half) {
        velocity = { x: rail.dx * sliding.speed, y: rail.dy * sliding.speed };
        spin = sliding.speed * 0.35;
        sliding = undefined;
      } else if (Math.abs(rail.dy) < 0.01 && Math.abs(sliding.speed) < 16) {
        break;
      }
    } else {
      const from = position;
      velocity.y += GRAVITY * STEP;
      position = { x: from.x + velocity.x * STEP, y: from.y + velocity.y * STEP };
      angle += spin * STEP;
      for (const rail of rails) {
        const offset = (point: Point) => (point.y - rail.y) * rail.dx - (point.x - rail.x) * rail.dy + RADIUS;
        const before = offset(from);
        const after = offset(position);
        if (before >= 0 || after < 0) continue;
        const fraction = -before / (after - before);
        const hit = { x: from.x + (position.x - from.x) * fraction, y: from.y + (position.y - from.y) * fraction };
        const along = (hit.x - rail.x) * rail.dx + (hit.y - rail.y) * rail.dy;
        if (Math.abs(along) > rail.half) continue;
        sliding = { rail, along, speed: (velocity.x * rail.dx + velocity.y * rail.dy) * 0.81 };
        position = hit;
        contact = rail.id;
        break;
      }

      if (!contact && from.y < CUP_Y && position.y >= CUP_Y) {
        const fraction = (CUP_Y - from.y) / (position.y - from.y);
        cupLanding = { x: from.x + (position.x - from.x) * fraction, y: CUP_Y };
        if (Math.abs(cupLanding.x - machine.cupX) <= 32) {
          success = contacts.includes('red') && contacts.includes('blue');
          frames.push({ ...cupLanding, angle, contact: 'cup' });
          contacts.push('cup');
          const startAngle = angle;
          for (let i = 1; i <= 36; i++) {
            const progress = i / 36;
            frames.push({
              x: cupLanding.x + (machine.cupX - cupLanding.x) * progress,
              y: CUP_Y + 45 * (1 - (1 - progress) ** 2),
              angle: startAngle + (12 - startAngle) * progress,
            });
          }
          break;
        }
      }
      if (position.y >= FLOOR || position.x < -40 || position.x > SIZE + 40) {
        frames.push({ ...position, angle, contact: 'floor' });
        contacts.push('floor');
        break;
      }
    }
    if (contact) contacts.push(contact);
    frames.push({ ...position, angle, ...(contact ? { contact } : {}) });
  }
  return { frames, contacts, success, cupLanding };
}

