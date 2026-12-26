import { styleOf } from "./styles";
import { TRAITS, type Bottle, type Person, type Trait, type Traits } from "./types";

/**
 * Bayesian linear regression, one per person: score ≈ bias + weights · traits.
 * It stays cautious with few ratings and reports how unsure it is.
 * Updated one observation at a time, so there is no matrix to invert.
 */
export interface TasteModel {
  mean: number[];
  cov: number[][];
}

/** Assumed average score before we know anything about someone. */
export const BASELINE = 3.4;
const DIM = TRAITS.length + 1;
const PRIOR_VAR = 0.4;
const RATING_NOISE = 0.5;

export const WORDS: { id: string; label: string; trait: Trait; direction: 1 | -1 }[] = [
  { id: "heavy", label: "Too heavy", trait: "body", direction: -1 },
  { id: "thin", label: "Too light", trait: "body", direction: 1 },
  { id: "sharp", label: "Too sharp", trait: "acid", direction: -1 },
  { id: "drying", label: "Too drying", trait: "tannin", direction: -1 },
  { id: "oaky", label: "Too oaky", trait: "oak", direction: -1 },
  { id: "jammy", label: "Too fruity", trait: "fruit", direction: -1 },
  { id: "funky", label: "Too funky", trait: "funk", direction: -1 },
];

const features = (t: Traits) => [1, ...TRAITS.map((k) => t[k])];
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i]!, 0);

function prior(): TasteModel {
  return {
    mean: Array.from({ length: DIM }, (_, i) => (i === 0 ? BASELINE : 0)),
    cov: Array.from({ length: DIM }, (_, i) => Array.from({ length: DIM }, (_, j) => (i === j ? PRIOR_VAR : 0))),
  };
}

function observe(m: TasteModel, x: number[], y: number, noise: number): TasteModel {
  const px = m.cov.map((row) => dot(row, x));
  const s = dot(x, px) + noise;
  const err = y - dot(m.mean, x);
  return {
    mean: m.mean.map((v, i) => v + (px[i]! * err) / s),
    cov: m.cov.map((row, i) => row.map((v, j) => v - (px[i]! * px[j]!) / s)),
  };
}

export const isRevealed = (b: Bottle) => b.drinkers.every((id) => b.ratings[id]);

export function learnTaste(person: Person, bottles: Bottle[]): TasteModel {
  let m = prior();
  for (const id of person.loved) m = observe(m, features(styleOf(id).traits), 4.6, RATING_NOISE);
  for (const id of person.hated) m = observe(m, features(styleOf(id).traits), 1.6, RATING_NOISE);
  for (const b of bottles) {
    const r = b.ratings[person.id];
    // Half-rated bottles stay out, or a changed pick could give away a hidden score.
    if (!r || !isRevealed(b)) continue;
    m = observe(m, features(styleOf(b.styleId).traits), r.score, RATING_NOISE);
    const word = WORDS.find((w) => w.id === r.word);
    if (word) {
      // "Too oaky" is evidence about the oak weight itself, not only about this bottle.
      const x = [0, ...TRAITS.map((k) => (k === word.trait ? 1 : 0))];
      m = observe(m, x, 0.8 * word.direction, 0.3);
    }
  }
  return m;
}

export function predict(m: TasteModel, traits: Traits): { score: number; sd: number } {
  const x = features(traits);
  return { score: dot(m.mean, x), sd: Math.sqrt(dot(x, m.cov.map((row) => dot(row, x)))) };
}

export const weightOf = (m: TasteModel, trait: Trait) => m.mean[TRAITS.indexOf(trait) + 1]!;

export const distance = (a: Traits, b: Traits) =>
  Math.sqrt(TRAITS.reduce((s, k) => s + (a[k] - b[k]) ** 2, 0));

export interface Progress {
  bottles: number;
  bothRated: number;
  /** Average miss in points: ours vs. always guessing that person's average so far. */
  modelError?: number;
  averageError?: number;
}

/** Replays history, predicting each bottle using only what came before it. */
export function progress(people: Person[], bottles: Bottle[]): Progress {
  const ordered = [...bottles].sort((a, b) => a.date.localeCompare(b.date));
  const shared = ordered.filter((b) => b.drinkers.length > 1);
  let n = 0, ours = 0, avg = 0;
  for (const p of people) {
    const seen: Bottle[] = [];
    for (const b of ordered) {
      const r = b.ratings[p.id];
      if (!r || !isRevealed(b)) continue;
      const past = seen.map((s) => s.ratings[p.id]!.score);
      const guess = past.length ? past.reduce((x, y) => x + y, 0) / past.length : BASELINE;
      ours += Math.abs(predict(learnTaste(p, seen), styleOf(b.styleId).traits).score - r.score);
      avg += Math.abs(guess - r.score);
      n++;
      seen.push(b);
    }
  }
  return {
    bottles: shared.length,
    bothRated: shared.filter(isRevealed).length,
    ...(n > 0 && { modelError: ours / n, averageError: avg / n }),
  };
}
