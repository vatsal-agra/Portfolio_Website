/**
 * A small NEAT (NeuroEvolution of Augmenting Topologies) implementation. Settings follow
 * config-feedforward.txt from github.com/vatsal-agra/flappy-bird-ai.
 */
export const INPUTS = 3;
export const OUTPUT = 3; // node ids: 0-2 inputs, 3 output, 4+ hidden
export const POPULATION = 20;

export interface Conn { from: number; to: number; weight: number; enabled: boolean }
export interface Genome {
  /** bias per output/hidden node */
  bias: Map<number, number>;
  /** keyed "from>to" */
  conns: Map<string, Conn>;
  fitness: number;
  species: number;
}
interface Species { id: number; rep: Genome; best: number; stale: number }
export interface Population { genomes: Genome[]; species: Species[]; generation: number; nextNode: number; nextSpecies: number }

const gauss = (sd = 1) => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()) * sd;
const clamp = (v: number) => Math.max(-30, Math.min(30, v));
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const key = (a: number, b: number) => `${a}>${b}`;

const newGenome = (): Genome => ({
  bias: new Map([[OUTPUT, gauss()]]),
  conns: new Map(
    Array.from({ length: INPUTS }, (_, i) => [key(i, OUTPUT), { from: i, to: OUTPUT, weight: gauss(), enabled: true }]),
  ),
  fitness: 0,
  species: 0,
});

export const cloneGenome = (g: Genome): Genome => ({
  bias: new Map(g.bias),
  conns: new Map([...g.conns].map(([k, c]) => [k, { ...c }])),
  fitness: 0,
  species: g.species,
});

/** Runs the network and returns every node's value, so the picture can show it thinking. */
export const activate = (g: Genome, inputs: number[]): Map<number, number> => {
  const values = new Map(inputs.map((v, i) => [i, v]));
  const visit = (id: number): number => {
    const known = values.get(id);
    if (known !== undefined) return known;
    let sum = g.bias.get(id) ?? 0;
    for (const c of g.conns.values()) if (c.enabled && c.to === id) sum += visit(c.from) * c.weight;
    const out = Math.tanh(2.5 * sum);
    values.set(id, out);
    return out;
  };
  g.bias.forEach((_, id) => visit(id));
  return values;
};

const reaches = (g: Genome, from: number, target: number): boolean =>
  from === target || [...g.conns.values()].some((c) => c.from === from && reaches(g, c.to, target));

const mutate = (g: Genome, pop: Population) => {
  if (Math.random() < 0.2) {
    const conn = pick([...g.conns.values()]);
    if (conn) {
      const id = pop.nextNode++;
      conn.enabled = false;
      g.bias.set(id, 0);
      g.conns.set(key(conn.from, id), { from: conn.from, to: id, weight: 1, enabled: true });
      g.conns.set(key(id, conn.to), { from: id, to: conn.to, weight: conn.weight, enabled: true });
    }
  }
  if (Math.random() < 0.2) {
    const hidden = [...g.bias.keys()].filter((id) => id !== OUTPUT);
    if (hidden.length) {
      const id = pick(hidden);
      g.bias.delete(id);
      g.conns.forEach((c, k) => (c.from === id || c.to === id) && g.conns.delete(k));
    }
  }
  if (Math.random() < 0.5) {
    const nodes = [...g.bias.keys()];
    const from = pick([...Array(INPUTS).keys(), ...nodes.filter((n) => n !== OUTPUT)]);
    const to = pick(nodes);
    const existing = g.conns.get(key(from, to));
    if (existing) existing.enabled = true;
    else if (!reaches(g, to, from)) g.conns.set(key(from, to), { from, to, weight: gauss(), enabled: true });
  }
  if (Math.random() < 0.5 && g.conns.size > 1) g.conns.delete(pick([...g.conns.keys()]));

  const nudge = (v: number, rate: number) => {
    const r = Math.random();
    return r < rate ? clamp(v + gauss(0.5)) : r < rate + 0.1 ? gauss() : v;
  };
  g.conns.forEach((c) => (c.weight = nudge(c.weight, 0.8)));
  g.bias.forEach((b, id) => g.bias.set(id, nudge(b, 0.7)));
};

const crossover = (a: Genome, b: Genome): Genome => {
  const [fit, other] = a.fitness >= b.fitness ? [a, b] : [b, a];
  const child = cloneGenome(fit);
  child.conns.forEach((c, k) => {
    const match = other.conns.get(k);
    if (match && Math.random() < 0.5) c.weight = match.weight;
  });
  child.bias.forEach((_, id) => {
    const match = other.bias.get(id);
    if (match !== undefined && Math.random() < 0.5) child.bias.set(id, match);
  });
  return child;
};

const distance = (a: Genome, b: Genome) => {
  const part = <T,>(x: Map<unknown, T>, y: Map<unknown, T>, diff: (p: T, q: T) => number) => {
    let d = 0;
    x.forEach((v, k) => (d += y.has(k) ? diff(v, y.get(k)!) * 0.5 : 1));
    y.forEach((_, k) => (d += x.has(k) ? 0 : 1));
    return d / Math.max(x.size, y.size, 1);
  };
  return (
    part(a.conns, b.conns, (p, q) => Math.abs(p.weight - q.weight)) + part(a.bias, b.bias, (p, q) => Math.abs(p - q))
  );
};

const speciate = (pop: Population) => {
  const members = new Map<number, Genome[]>();
  for (const g of pop.genomes) {
    let s = pop.species.find((sp) => distance(g, sp.rep) < 3);
    if (!s) {
      s = { id: pop.nextSpecies++, rep: g, best: -Infinity, stale: 0 };
      pop.species.push(s);
    }
    g.species = s.id;
    members.set(s.id, [...(members.get(s.id) ?? []), g]);
  }
  pop.species = pop.species.filter((s) => members.has(s.id));
  pop.species.forEach((s) => (s.rep = pick(members.get(s.id)!)));
};

export const createPopulation = (): Population => {
  const pop: Population = {
    genomes: Array.from({ length: POPULATION }, newGenome),
    species: [],
    generation: 1,
    nextNode: OUTPUT + 1,
    nextSpecies: 0,
  };
  speciate(pop);
  return pop;
};

/** Breeds the next generation from the current fitness scores. */
export const evolve = (pop: Population) => {
  const groups = pop.species.map((s) => {
    const members = pop.genomes.filter((g) => g.species === s.id).sort((a, b) => b.fitness - a.fitness);
    s.stale = members[0].fitness > s.best ? 0 : s.stale + 1;
    s.best = Math.max(s.best, members[0].fitness);
    return { s, members };
  });
  groups.sort((a, b) => b.members[0].fitness - a.members[0].fitness);
  const alive = groups.filter((g, i) => i < 2 || g.s.stale < 20);

  const all = pop.genomes.map((g) => g.fitness);
  const min = Math.min(...all);
  const range = Math.max(1, Math.max(...all) - min);
  const share = alive.map(({ members }) => members.reduce((t, g) => t + (g.fitness - min) / range, 0) / members.length + 0.01);
  const total = share.reduce((a, b) => a + b, 0);

  const next: Genome[] = [];
  alive.forEach(({ members }, i) => {
    const size = Math.max(2, Math.round((share[i] / total) * POPULATION));
    const parents = members.slice(0, Math.max(2, Math.ceil(members.length * 0.2)));
    for (let n = 0; n < size && next.length < POPULATION; n++) {
      if (n < 2 && members[n]) next.push(cloneGenome(members[n]));
      else {
        const child = crossover(pick(parents), pick(parents));
        mutate(child, pop);
        next.push(child);
      }
    }
  });
  while (next.length < POPULATION) {
    const child = cloneGenome(alive[0].members[0]);
    mutate(child, pop);
    next.push(child);
  }
  pop.genomes = next;
  pop.generation++;
  speciate(pop);
};
