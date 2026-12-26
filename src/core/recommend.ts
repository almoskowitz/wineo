import { DISHES, foodShift } from "./food";
import { styleOf } from "./styles";
import { distance, isRevealed, learnTaste, predict, weightOf, type TasteModel } from "./taste";
import { TRAITS, type Bottle, type Evening, type MenuItem, type Person, type Trait } from "./types";

export interface PersonScore {
  person: Person;
  score: number;
  sd: number;
  reason: string;
}
export interface ScoredItem {
  item: MenuItem;
  people: PersonScore[];
  /** Leans toward whoever likes it least, so nobody is stuck with a bad bottle. */
  together: number;
  /** Same, after subtracting our uncertainty. */
  cautious: number;
  novelty: number;
  markup?: number;
}
export interface Pick {
  kind: "safe" | "value" | "adventure";
  title: string;
  why: string;
  scored: ScoredItem;
}
export interface PourPlan {
  kind: "bottle" | "half" | "glasses";
  cost: number;
  /** Average predicted score per glass poured. */
  enjoyment: number;
  /** Same, minus our uncertainty. Plans are compared on this so a lucky guess can't win. */
  cautious: number;
  lines: string[];
  leftover: number;
}
export interface Recommendation {
  picks: Pick[];
  plans: PourPlan[];
  recommended?: PourPlan;
  planWhy?: string;
}

const GLASSES_PER_BOTTLE = 5; // 750 ml at 150 ml a glass
const GLASSES_PER_HALF = 2.5;
/** A cheaper plan wins unless the dearer one is better by more than this many points. */
const WORTH_PAYING_FOR = 0.3;

const clamp = (n: number) => Math.max(1, Math.min(5, n));
const group = (scores: number[]) =>
  0.7 * Math.min(...scores) + (0.3 * scores.reduce((a, b) => a + b, 0)) / scores.length;
const best = <T,>(xs: T[], f: (x: T) => number): T | undefined =>
  xs.reduce<T | undefined>((b, x) => (b === undefined || f(x) > f(b) ? x : b), undefined);

const HIGH: Record<Trait, string> = {
  body: "a full body", acid: "bright acidity", tannin: "firm tannins", oak: "oak", fruit: "ripe fruit", funk: "a funky side",
};
const LOW: Record<Trait, string> = {
  body: "a light body", acid: "soft acidity", tannin: "a smooth texture", oak: "unoaked wines", fruit: "restrained fruit", funk: "a clean style",
};

function explain(person: Person, m: TasteModel, item: MenuItem, dishId: string | undefined, history: Bottle[]): string {
  const { traits } = styleOf(item.styleId);
  const parts: string[] = [];
  const liked = best(
    history.filter((b) => isRevealed(b) && (b.ratings[person.id]?.score ?? 0) >= 4 && distance(styleOf(b.styleId).traits, traits) < 0.6),
    (b) => -distance(styleOf(b.styleId).traits, traits),
  );
  const effects = TRAITS.map((k) => ({ k, v: weightOf(m, k) * traits[k] }));
  const up = best(effects, (e) => e.v)!;
  const down = best(effects, (e) => -e.v)!;
  const word = (k: Trait) => (traits[k] >= 0 ? HIGH : LOW)[k];

  if (liked) parts.push(`close to ${liked.name}, which you gave ${liked.ratings[person.id]!.score}`);
  else if (up.v > 0.12) parts.push(`you tend to like ${word(up.k)}`);
  if (down.v < -0.2) parts.push(`you’re usually less keen on ${word(down.k)}`);

  const dish = DISHES.find((d) => d.id === dishId);
  const shift = foodShift(dishId, traits);
  if (dish && shift > 0.15) parts.push(`good with ${dish.label.toLowerCase()}`);
  if (dish && shift < -0.15) parts.push(`not ideal with ${dish.label.toLowerCase()}`);

  const text = parts.join("; ") || "no strong signal yet, so this is mostly a guess";
  return text[0]!.toUpperCase() + text.slice(1) + ".";
}

export function scoreItems(items: MenuItem[], people: Person[], evening: Evening, history: Bottle[]): ScoredItem[] {
  const drinkers = people.filter((p) => evening.present.includes(p.id));
  if (!drinkers.length) return [];
  const models = drinkers.map((p) => learnTaste(p, history));
  const known = [
    ...drinkers.flatMap((p) => [...p.loved, ...p.hated]),
    ...history.filter(isRevealed).filter((b) => drinkers.some((p) => b.ratings[p.id])).map((b) => b.styleId),
  ].map((id) => styleOf(id).traits);

  return items.map((item) => {
    const { traits } = styleOf(item.styleId);
    const scores = drinkers.map((person, i): PersonScore => {
      const { score, sd } = predict(models[i]!, traits);
      const dish = evening.dishes[person.id];
      return { person, sd, score: clamp(score + foodShift(dish, traits)), reason: explain(person, models[i]!, item, dish, history) };
    });
    const mid = item.retail && (item.retail.low + item.retail.high) / 2;
    return {
      item,
      people: scores,
      together: group(scores.map((s) => s.score)),
      cautious: group(scores.map((s) => s.score - s.sd)),
      novelty: known.length ? Math.min(...known.map((k) => distance(k, traits))) : 1,
      ...(mid && item.bottle && { markup: item.bottle / mid }),
    };
  });
}

function choosePicks(scored: ScoredItem[], budget: number): Pick[] {
  let pool = scored.filter((s) => s.item.bottle !== undefined && s.item.bottle <= budget);
  const safe = best(pool, (s) => s.cautious);
  if (!safe) return [];
  const both = safe.people.length > 1;
  const top = Math.max(...pool.map((s) => s.together));
  const picks: Pick[] = [];

  // "Value" has to suit each person, not just the pair's blend, and can't cost more than the safe pick.
  const lowest = (s: ScoredItem) => Math.min(...s.people.map((p) => p.score));
  const floor = Math.min(3, lowest(safe));
  const suits = (s: ScoredItem) => s.together >= top - 0.5 && lowest(s) >= floor && s.item.bottle! <= safe.item.bottle!;
  const compromise = both && lowest(safe) < 3.3;
  const cheapestMarkup = best(pool.filter((s) => suits(s) && s.markup), (s) => -s.markup!);
  const safeIsBestValue = cheapestMarkup === safe;
  picks.push({
    kind: "safe",
    title: compromise ? "Best compromise" : both ? "Safe for both" : "Safe choice",
    why: compromise
      ? "You want different things tonight, so no bottle here is a clear win for both of you."
      : safeIsBestValue ? "The surest bet here, and also the lowest markup among similar-priced or cheaper wines that suit you." : "The surest bet on this list, even allowing for what we don't know yet.",
    scored: safe,
  });
  pool = pool.filter((s) => s !== safe);

  const value = best(pool.filter((s) => suits(s) && s.markup), (s) => -s.markup!);
  const cheap = value ?? best(pool.filter(suits), (s) => -s.item.bottle!);
  if (cheap) {
    picks.push({
      kind: "value",
      title: value ? (safeIsBestValue ? "Next-best value" : "Best value") : "Lowest price",
      why: value ? "The lowest markup among the remaining wines that suit you, without costing more than the first pick." : "The cheapest wine that suits you. We have no shop prices to compare.",
      scored: cheap,
    });
    pool = pool.filter((s) => s !== cheap);
  }

  const adventure = best(
    pool.filter((s) => s.novelty > 0.45 && s.together >= top - 1),
    (s) => s.together + 0.6 * s.novelty,
  );
  if (adventure) {
    picks.push({ kind: "adventure", title: "Adventure", why: "Unlike anything you've told us about, but with a fair chance of landing.", scored: adventure });
  }
  return picks;
}

function planPours(scored: ScoredItem[], evening: Evening, budget: number): PourPlan[] {
  const drinkers = scored[0]?.people.map((p) => p.person) ?? [];
  const wants = drinkers.map((p) => evening.glasses[p.id] ?? 2);
  const total = wants.reduce((a, b) => a + b, 0);
  if (!total) return [];
  const byGlass = scored.filter((s) => s.item.glass !== undefined);
  const sure = (p: PersonScore) => p.score - p.sd;
  const perGlass = (s: ScoredItem, f: (p: PersonScore) => number) => s.people.reduce((sum, p, i) => sum + f(p) * wants[i]!, 0) / total;
  const plural = (n: number) => `${n} ${n === 1 ? "glass" : "glasses"}`;
  const plans: PourPlan[] = [];

  for (const [kind, holds] of [["bottle", GLASSES_PER_BOTTLE], ["half", GLASSES_PER_HALF]] as const) {
    const extra = Math.max(0, Math.ceil(total - holds));
    const topUp = extra ? best(byGlass, (s) => s.cautious) : undefined;
    if (extra && !topUp) continue;
    const options = scored.filter((s) => s.item[kind] !== undefined && s.item[kind]! + extra * (topUp?.item.glass ?? 0) <= budget);
    const main = best(options, (s) => s.cautious);
    if (!main) continue;
    const cost = main.item[kind]! + extra * (topUp?.item.glass ?? 0);
    // Don't suggest a half plus glasses when a whole bottle costs no more.
    if (kind === "half" && extra && plans.some((p) => p.kind === "bottle" && p.cost <= cost)) continue;
    const blend = (f: (p: PersonScore) => number) =>
      (perGlass(main, f) * (total - extra) + (topUp ? perGlass(topUp, f) * extra : 0)) / total;
    plans.push({
      kind,
      cost,
      enjoyment: blend((p) => p.score),
      cautious: blend(sure),
      lines: [
        `${kind === "bottle" ? "Bottle" : "Half bottle"} of ${main.item.name}`,
        ...(topUp ? [`Plus ${plural(extra)} of ${topUp.item.name}`] : []),
      ],
      leftover: Math.max(0, holds - total),
    });
  }

  // Everyone picks their own glass. Lists are short, so try every combination.
  let combos: ScoredItem[][] = [[]];
  for (const _ of drinkers) combos = combos.flatMap((c) => byGlass.map((g) => [...c, g]));
  const priced = combos
    .filter((c) => c.length > 0)
    .map((c) => ({
      c,
      cost: c.reduce((sum, g, i) => sum + g.item.glass! * wants[i]!, 0),
      enjoyment: c.reduce((sum, g, i) => sum + g.people[i]!.score * wants[i]!, 0) / total,
      cautious: c.reduce((sum, g, i) => sum + sure(g.people[i]!) * wants[i]!, 0) / total,
    }))
    .filter((x) => x.cost <= budget);
  const peak = Math.max(...priced.map((x) => x.cautious));
  const glasses = best(priced.filter((x) => x.cautious >= peak - 0.15), (x) => -x.cost);
  if (glasses) {
    plans.push({
      kind: "glasses",
      cost: glasses.cost,
      enjoyment: glasses.enjoyment,
      cautious: glasses.cautious,
      lines: glasses.c.flatMap((g, i) => (wants[i] ? [`${drinkers[i]!.name}: ${plural(wants[i]!)} of ${g.item.name}`] : [])),
      leftover: 0,
    });
  }
  return plans.sort((a, b) => a.cost - b.cost);
}

export function recommend(items: MenuItem[], people: Person[], evening: Evening, history: Bottle[]): Recommendation {
  const scored = scoreItems(items, people, evening, history);
  const budget = evening.budget ?? Infinity;
  const picks = choosePicks(scored, budget);
  const plans = planPours(scored, evening, budget);
  if (!plans.length) return { picks, plans };

  const top = Math.max(...plans.map((p) => p.cautious));
  const recommended = plans.find((p) => p.cautious >= top - WORTH_PAYING_FOR)!; // plans are cheapest first
  const cheapest = plans[0]!;
  const planWhy =
    plans.length === 1
      ? "The only option that fits tonight."
      : recommended === cheapest
        ? recommended.cautious === top
          ? "The cheapest option, and the best match for you too."
          : "The cheapest option, and nothing pricier is clearly better for you."
        : `Costs $${Math.round(recommended.cost - cheapest.cost)} more than the cheapest option, but should suit you noticeably better.`;
  return { picks, plans, recommended, planWhy };
}
