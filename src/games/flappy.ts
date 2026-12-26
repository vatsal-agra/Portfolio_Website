/** Flappy Bird rules, using the physics from the original Pygame version (30 ticks a second). */
export const W = 500;
export const H = 650;
export const GROUND = 560;
export const GAP = 200;
export const PIPE_W = 90;
export const BIRD_X = 150;
export const BIRD_R = 18;
export const TICK = 1000 / 30;
const SPEED = 5;

export interface Bird { y: number; prevY: number; start: number; vel: number; ticks: number; alive: boolean }
export interface Pipe { x: number; top: number; passed: boolean }
export interface World { pipes: Pipe[]; score: number; ticks: number }

export const newBird = (y = 300): Bird => ({ y, prevY: y, start: y, vel: 0, ticks: 0, alive: true });

const newPipe = (x: number): Pipe => ({ x, top: 50 + Math.random() * (GROUND - GAP - 100), passed: false });
export const newWorld = (): World => ({ pipes: [newPipe(600)], score: 0, ticks: 0 });

export const jump = (b: Bird) => {
  b.vel = -10.5;
  b.ticks = 0;
  b.start = b.y;
};

export const moveBird = (b: Bird) => {
  b.prevY = b.y;
  b.ticks++;
  let d = Math.min(16, b.vel * b.ticks + 1.5 * b.ticks ** 2);
  if (d <= 0) d -= 2;
  b.y += d;
};

/** Moves the pipes on by one tick. Returns true when a pipe has just been cleared. */
export const moveWorld = (w: World) => {
  w.ticks++;
  let cleared = false;
  for (const p of w.pipes) {
    p.x -= SPEED;
    if (!p.passed && p.x + PIPE_W < BIRD_X - BIRD_R) {
      p.passed = true;
      cleared = true;
    }
  }
  if (cleared) w.score++;
  if (w.pipes[w.pipes.length - 1].x < W - 230) w.pipes.push(newPipe(W + 60));
  w.pipes = w.pipes.filter((p) => p.x > -PIPE_W);
  return cleared;
};

export const hits = (b: Bird, w: World) =>
  b.y + BIRD_R >= GROUND ||
  b.y - BIRD_R <= 0 ||
  w.pipes.some(
    (p) =>
      BIRD_X + BIRD_R > p.x && BIRD_X - BIRD_R < p.x + PIPE_W && (b.y - BIRD_R < p.top || b.y + BIRD_R > p.top + GAP),
  );

export const nextPipe = (w: World) => w.pipes.find((p) => !p.passed) ?? w.pipes[w.pipes.length - 1];

/** What each network sees: its height, and how far it is from the top and bottom of the next gap. */
export const look = (b: Bird, w: World) => {
  const p = nextPipe(w);
  return [b.y, Math.abs(b.y - p.top), Math.abs(b.y - p.top - GAP)];
};
