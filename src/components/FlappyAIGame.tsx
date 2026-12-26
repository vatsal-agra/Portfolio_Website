import { useEffect, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  BIRD_X, GAP, GROUND, H, PIPE_W, TICK, W, hits, jump, look, moveBird, moveWorld, newBird, newWorld,
  type Bird, type World,
} from '@/games/flappy';
import { INPUTS, OUTPUT, activate, cloneGenome, createPopulation, evolve, type Genome, type Population } from '@/games/neat';

const SOLVED = 30;
const SPEEDS = [1, 3, 10];
const COLORS = ['#f7c948', '#ef6f53', '#5fb3d9', '#b388eb', '#7bc86c', '#f59ac0'];
const YOU = '#f7c948';
const AI = '#5fb3d9';
type Mode = 'learn' | 'race';

interface Sim {
  mode: Mode;
  pop: Population;
  world: World;
  birds: Bird[];
  /** one per bird; null is the player */
  brains: (Genome | null)[];
  best: Genome;
  bestScore: number;
  started: boolean;
}

const startRound = (s: Sim) => {
  s.world = newWorld();
  s.started = s.mode === 'learn';
  s.brains = s.mode === 'learn' ? s.pop.genomes : [s.best, null];
  s.birds = s.brains.map((_, i) => newBird(s.mode === 'race' && i === 0 ? 230 : 300));
  if (s.mode === 'learn') s.pop.genomes.forEach((g) => (g.fitness = 0));
};

const newSim = (): Sim => {
  const pop = createPopulation();
  const s: Sim = { mode: 'learn', pop, world: newWorld(), birds: [], brains: [], best: pop.genomes[0], bestScore: 0, started: true };
  startRound(s);
  return s;
};

const tick = (s: Sim) => {
  if (!s.started) return;
  s.birds.forEach((b, i) => {
    if (!b.alive) return;
    moveBird(b);
    const brain = s.brains[i];
    if (!brain) return;
    brain.fitness += 0.1;
    if (activate(brain, look(b, s.world)).get(OUTPUT)! > 0.5) jump(b);
  });
  const cleared = moveWorld(s.world);
  s.birds.forEach((b, i) => {
    if (!b.alive) return;
    const brain = s.brains[i];
    if (hits(b, s.world)) {
      b.alive = false;
      if (brain) brain.fitness -= 1;
    } else if (cleared && brain) brain.fitness += 5;
  });

  if (s.mode !== 'learn') return;
  if (s.world.score > s.bestScore) {
    s.bestScore = s.world.score;
    const leader = s.birds.findIndex((b) => b.alive);
    if (leader >= 0) s.best = cloneGenome(s.pop.genomes[leader]);
  }
  if (s.birds.every((b) => !b.alive)) {
    evolve(s.pop);
    startRound(s);
  }
};

const drawBird = (c: CanvasRenderingContext2D, y: number, tilt: number, color: string, flap: number, alpha: number) => {
  c.save();
  c.globalAlpha = alpha;
  c.translate(BIRD_X, y);
  c.rotate(tilt);
  c.lineWidth = 2.5;
  c.strokeStyle = '#3b2a20';
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(0, 0, 21, 16, 0, 0, 7);
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)';
  c.beginPath();
  c.ellipse(-8, 1 + flap * 3, 10, 6 + flap * 2, -0.3, 0, 7);
  c.fill();
  c.stroke();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(9, -6, 6, 0, 7);
  c.fill();
  c.stroke();
  c.fillStyle = '#3b2a20';
  c.beginPath();
  c.arc(11, -6, 2.4, 0, 7);
  c.fill();
  c.fillStyle = '#f0782c';
  c.beginPath();
  c.ellipse(20, 3, 8, 4.5, 0, 0, 7);
  c.fill();
  c.stroke();
  c.restore();
};

const drawScene = (c: CanvasRenderingContext2D, s: Sim, t: number) => {
  const shift = s.started ? t * 5 : 0;
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.fillStyle = '#8fd3e8';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#c9ecf3';
  for (let i = 0; i < 4; i++) {
    const x = ((i * 190 - s.world.ticks * 0.6) % 760 + 760) % 760 - 120;
    c.beginPath();
    c.ellipse(x, 470 + (i % 2) * 16, 95, 48, 0, 0, 7);
    c.ellipse(x + 80, 500, 100, 52, 0, 0, 7);
    c.fill();
  }
  c.fillStyle = '#a5dba0';
  c.fillRect(0, 520, W, 60);

  c.lineWidth = 3;
  c.strokeStyle = '#2f5d2b';
  for (const p of s.world.pipes) {
    const x = p.x - shift;
    const body = c.createLinearGradient(x, 0, x + PIPE_W, 0);
    body.addColorStop(0, '#5da84f');
    body.addColorStop(0.3, '#a4e08a');
    body.addColorStop(1, '#4a8f3f');
    c.fillStyle = body;
    for (const [y, h, lip] of [[-10, p.top + 10, p.top - 28], [p.top + GAP, GROUND - p.top - GAP, p.top + GAP]]) {
      c.fillRect(x + 5, y, PIPE_W - 10, h);
      c.strokeRect(x + 5, y, PIPE_W - 10, h);
      c.fillRect(x, lip, PIPE_W, 28);
      c.strokeRect(x, lip, PIPE_W, 28);
    }
  }

  c.fillStyle = '#e0cf94';
  c.fillRect(0, GROUND, W, H - GROUND);
  c.fillStyle = '#7dbb5a';
  c.fillRect(0, GROUND, W, 14);
  c.fillStyle = '#69a549';
  for (let x = -((s.world.ticks * 5 + shift) % 40); x < W; x += 40) c.fillRect(x, GROUND, 20, 14);

  s.birds.forEach((b, i) => {
    if (!b.alive) return;
    const y = b.prevY + (b.y - b.prevY) * t;
    const tilt = s.started ? Math.max(-0.4, Math.min(1.2, (b.y - b.prevY) * 0.06)) : 0;
    const brain = s.brains[i];
    const color = s.mode === 'race' ? (brain ? AI : YOU) : COLORS[i % COLORS.length];
    drawBird(c, y, tilt, color, Math.sin(s.world.ticks * 0.9 + i), s.mode === 'race' && brain ? 0.8 : 1);
  });
};

/** Draws the leading bird's network, lit up by what it is "thinking" right now. */
const drawBrain = (c: CanvasRenderingContext2D, g: Genome, inputs: number[]) => {
  const { width, height } = c.canvas;
  c.clearRect(0, 0, width, height);
  const values = activate(g, inputs);
  const hidden = [...g.bias.keys()].filter((id) => id !== OUTPUT);
  const at = new Map<number, [number, number]>();
  for (let i = 0; i < INPUTS; i++) at.set(i, [210, 50 + i * 75]);
  at.set(OUTPUT, [470, 125]);
  hidden.forEach((id, i) => at.set(id, [340 + (i % 2 ? 26 : -14), ((i + 1) * height) / (hidden.length + 1)]));

  for (const conn of g.conns.values()) {
    const a = at.get(conn.from);
    const b = at.get(conn.to);
    if (!conn.enabled || !a || !b) continue;
    c.strokeStyle = conn.weight > 0 ? '#9fd089' : '#ef8a72';
    c.lineWidth = 1.5 + Math.min(6, Math.abs(conn.weight) * 1.6);
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
  }
  at.forEach(([x, y], id) => {
    const on = id < INPUTS || (values.get(id) ?? 0) > 0.5;
    c.fillStyle = on ? '#fff' : '#4a403b';
    c.strokeStyle = '#fff';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, y, 14, 0, 7);
    c.fill();
    c.stroke();
  });
  c.fillStyle = '#fff';
  c.font = '500 24px Archivo, sans-serif';
  c.textBaseline = 'middle';
  c.textAlign = 'right';
  ['Height', 'Gap top', 'Gap bottom'].forEach((label, i) => c.fillText(label, 184, 50 + i * 75));
  c.textAlign = 'left';
  c.fillText('Flap', 496, 125);
};

export default function FlappyAIGame({ onClose }: { onClose: () => void }) {
  const scene = useRef<HTMLCanvasElement>(null);
  const brain = useRef<HTMLCanvasElement>(null);
  const sim = useRef<Sim>();
  if (!sim.current) sim.current = newSim();
  const speed = useRef(1);
  const [speedShown, setSpeedShown] = useState(1);
  const [hud, setHud] = useState({ mode: 'learn' as Mode, gen: 1, alive: 20, score: 0, best: 0, started: true, you: true, ai: true });

  useEffect(() => {
    const c = scene.current!.getContext('2d')!;
    const bc = brain.current!.getContext('2d')!;
    let frame = 0;
    let last = performance.now();
    let owed = 0;
    let shown = '';
    const loop = (now: number) => {
      const s = sim.current!;
      owed += Math.min(100, now - last) * (s.mode === 'learn' ? speed.current : 1);
      last = now;
      while (owed >= TICK) {
        owed -= TICK;
        const player = s.mode === 'race' ? s.birds[1] : null;
        if (!player || player.alive) tick(s);
      }
      const frozen = s.mode === 'race' && !s.birds[1].alive;
      drawScene(c, s, frozen ? 0 : owed / TICK);
      const leader = s.birds.findIndex((b, i) => b.alive && s.brains[i]);
      if (leader >= 0) drawBrain(bc, s.brains[leader]!, look(s.birds[leader], s.world));

      const next = {
        mode: s.mode, gen: s.pop.generation, alive: s.birds.filter((b) => b.alive).length, score: s.world.score,
        best: s.bestScore, started: s.started, you: s.mode === 'learn' || s.birds[1].alive, ai: s.mode === 'learn' || s.birds[0].alive,
      };
      const id = JSON.stringify(next);
      if (id !== shown) {
        shown = id;
        setHud(next);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const setMode = (mode: Mode) => {
    sim.current!.mode = mode;
    startRound(sim.current!);
  };
  const flap = () => {
    const s = sim.current!;
    if (s.mode !== 'race') return;
    if (!s.birds[1].alive) return;
    s.started = true;
    jump(s.birds[1]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'ArrowUp') return;
      if (sim.current!.mode !== 'race') return;
      e.preventDefault();
      if (e.repeat) return;
      if (sim.current!.birds[1].alive) flap();
      else startRound(sim.current!);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const racing = hud.mode === 'race';
  const solved = hud.best >= SOLVED;

  return (
    <div className="bg-[hsl(var(--night))] p-4 text-white sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xl font-semibold">Flappy Bird AI</p>
        <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 hover:text-white" onClick={onClose}>
          <X className="mr-2 h-4 w-4" /> Close
        </Button>
      </div>

      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="relative mx-auto w-full max-w-[min(500px,calc(78svh*0.77))]">
          <canvas
            ref={scene}
            width={W * 2}
            height={H * 2}
            onPointerDown={flap}
            className={`block w-full rounded-md ${racing ? 'touch-none cursor-pointer select-none' : ''}`}
          />
          <p className="pointer-events-none absolute inset-x-0 top-4 text-center text-5xl font-bold [text-shadow:0_2px_0_#3b2a20]">
            {hud.score}
          </p>
          {racing && !hud.started && (
            <p className="pointer-events-none absolute inset-x-6 top-[60%] rounded-md bg-black/70 p-3 text-center font-medium">
              Press Space or tap to flap. You are yellow, the AI is blue.
            </p>
          )}
          {racing && !hud.you && (
            <div className="absolute inset-0 grid place-content-center gap-4 rounded-md bg-black/60 text-center">
              <p className="text-3xl font-bold">{hud.ai ? 'The AI wins' : 'You beat the AI'}</p>
              <Button onClick={() => startRound(sim.current!)}>Race again</Button>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <p className="leading-relaxed text-white/80">
            {racing
              ? 'You against the best network so far. Let it train for longer and it gets harder to beat.'
              : solved
                ? 'Solved. No one told these birds the rules, they worked it out by trial and error. Think you can beat them?'
                : 'Twenty birds, each with its own small neural network. The best ones breed, and the next generation flies a little better.'}
          </p>

          <dl className="grid grid-cols-3 gap-3">
            {[['Generation', hud.gen], [racing ? 'In the race' : 'Still flying', hud.alive], ['Best score', hud.best]].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse justify-end">
                <dt className="text-sm text-white/70">{k}</dt>
                <dd className="text-3xl font-bold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>

          <div>
            <p className="font-medium">{racing ? "The AI's brain" : "The leader's brain"}</p>
            <canvas ref={brain} width={560} height={250} className="mt-2 block w-full rounded-md bg-white/5" />
          </div>

          {!racing && (
            <div className="flex items-center gap-2" role="group" aria-label="Training speed">
              <span className="mr-1">Speed</span>
              {SPEEDS.map((v) => (
                <button
                  key={v}
                  aria-pressed={speedShown === v}
                  onClick={() => {
                    speed.current = v;
                    setSpeedShown(v);
                  }}
                  className="min-w-12 rounded-md bg-white/10 px-3 py-2 font-medium hover:bg-white/20 aria-pressed:bg-white aria-pressed:text-foreground"
                >
                  {v}x
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2 md:mt-auto">
            <Button onClick={() => setMode(racing ? 'learn' : 'race')}>{racing ? 'Back to training' : 'Race the AI'}</Button>
            {!racing && (
              <Button
                variant="ghost"
                className="text-white hover:bg-white/10 hover:text-white"
                onClick={() => (sim.current = newSim())}
              >
                <RotateCcw className="mr-2 h-4 w-4" /> Start over
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
