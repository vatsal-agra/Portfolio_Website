/** Level data and movement for the obstacle course. Block positions come from the original Ursina game. */
export type Vec = [number, number, number];
/** A unit cube. x and z are its centre, y is the height of its top face. */
export interface Block { pos: Vec; kind: 'path' | 'light' | 'dark' | 'decoy' | 'trigger'; level: number }

export const LEVELS: { color: string; name: string; path: Vec[] }[] = [
  { color: '#00ff00', name: 'Green', path: [[4, 1, 1], [7, 2, 3], [8, 3, 7], [11, 2, 10], [14, 3, 13], [16, 5, 15]] },
  { color: '#ff8000', name: 'Orange', path: [[24, -2, 24], [26, 0, 27], [23, 2, 28], [25, 3, 30], [26, -2, 36], [27, 0, 38], [28, -1, 40]] },
  {
    color: '#ff0080', name: 'Pink',
    path: [[28, 0, 43], [26, 1, 44], [24, 1, 44], [21, -2, 41], [19, -1, 39], [17, -1, 37], [15, 1, 39], [13, -2, 34], [11, -1, 31], [10, 0, 29], [8, -1, 29]],
  },
  {
    color: '#ffff00', name: 'Yellow',
    path: [[2, -1, 26], [0, 0, 24], [2, 1, 22], [-1, 2, 20], [-3, 1, 18], [-2, 2, 16], [0, 3, 14], [2, 2, 12], [0, 3, 10], [-2, 4, 8], [-3, 5, 6], [-1, 4, 3]],
  },
];

/** Where you stand to press each platform's trigger; also the respawn points. */
export const TRIGGERS: Vec[] = [[1, 0, 3], [21, -1, 21], [31, -1, 41], [5, -1, 29], [1, 6, 2]];
export const SPAWNS: Vec[] = [[1, 0, 1], [21, -1, 21], [31, -1, 41], [5, -1, 29]];

const base = (): Block[] => {
  const out: Block[] = [];
  const add = (pos: Vec, kind: Block['kind'], level = 0) => out.push({ pos, kind, level });
  for (let x = -1; x <= 3; x++)
    for (let z = -1; z <= 3; z++) {
      const edge = x === -1 || x === 3 || z === -1 || z === 3;
      if (x === 1 && z === 3) add([x, 0, z], 'trigger', 0);
      else add([x, 0, z], edge ? 'decoy' : 'path', 0);
    }
  TRIGGERS.slice(1, 4).forEach(([cx, , cz], i) => {
    for (const y of [0, -1])
      for (let x = -1; x <= 1; x++)
        for (let z = -1; z <= 1; z++)
          if (x || z) add([cx + x, y, cz + z], (x + z) % 2 ? 'dark' : 'light', i + 1);
    add([cx, -1, cz], 'trigger', i + 1);
  });
  for (let x = 0; x <= 2; x++)
    for (let z = 1; z <= 3; z++) if (x !== 1 || z !== 2) add([x, 6, z], (x + z) % 2 ? 'dark' : 'light', 4);
  add([1, 5, 2], 'dark', 4);
  add([1, 6, 2], 'trigger', 4);
  return out;
};

export const BASE = base();
export const pathBlocks = (level: number): Block[] => LEVELS[level].path.map((pos) => ({ pos, kind: 'path', level }));

const RADIUS = 0.3;
const HEIGHT = 1.75;
const GRAVITY = 23;
const JUMP = 10.4; // a little over two blocks high
const SPEED = 5;

export interface Player { x: number; y: number; z: number; vx: number; vy: number; vz: number; grounded: boolean; air: number }
export const spawnPlayer = ([x, y, z]: Vec): Player => ({ x, y: y + 0.05, z, vx: 0, vy: 0, vz: 0, grounded: false, air: 0 });

const overlaps = (p: Player, [bx, by, bz]: Vec) =>
  Math.abs(p.x - bx) < 0.5 + RADIUS && Math.abs(p.z - bz) < 0.5 + RADIUS && p.y < by - 1e-6 && p.y + HEIGHT > by - 1;

/** Ursina's controller lifts you onto a ledge when your feet are within half a block of its top. */
const stepUp = (p: Player, ledge: Vec, blocks: Vec[]) => {
  if (p.vy > 0 || ledge[1] - p.y >= 0.5) return false;
  const y = p.y;
  p.y = ledge[1];
  if (!blocks.some((b) => overlaps(p, b))) return true;
  p.y = y;
  return false;
};

/** Advances the player by dt seconds. moveX/moveZ is the wanted direction, length 0 to 1. */
export const stepPlayer = (p: Player, blocks: Vec[], moveX: number, moveZ: number, jump: boolean, dt: number) => {
  const ease = Math.min(1, dt * (p.grounded ? 14 : 7));
  p.vx += (moveX * SPEED - p.vx) * ease;
  p.vz += (moveZ * SPEED - p.vz) * ease;
  p.air = p.grounded ? 0 : p.air + dt;
  // A short grace period makes jumps from the very edge count.
  if (jump && p.vy <= 0 && p.air < 0.1) {
    p.vy = JUMP;
    p.air = 1;
  }
  p.vy = Math.max(-30, p.vy - GRAVITY * dt);

  p.x += p.vx * dt;
  for (const b of blocks)
    if (overlaps(p, b) && !stepUp(p, b, blocks)) {
      p.x = b[0] + Math.sign(p.x - b[0] || 1) * (0.5 + RADIUS);
      p.vx = 0;
    }
  p.z += p.vz * dt;
  for (const b of blocks)
    if (overlaps(p, b) && !stepUp(p, b, blocks)) {
      p.z = b[2] + Math.sign(p.z - b[2] || 1) * (0.5 + RADIUS);
      p.vz = 0;
    }
  p.grounded = false;
  p.y += p.vy * dt;
  for (const b of blocks)
    if (overlaps(p, b)) {
      if (p.vy <= 0) {
        p.y = b[1];
        p.grounded = true;
      } else p.y = b[1] - 1 - HEIGHT;
      p.vy = 0;
    }
};
