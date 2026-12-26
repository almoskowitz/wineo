import { describe, expect, it } from "vitest";
import { recommend, scoreItems } from "./recommend";
import { SAMPLE_LIST } from "./sample";
import { styleOf } from "./styles";
import { learnTaste, predict, progress } from "./taste";
import type { Bottle, Evening, Person } from "./types";

const red: Person = { id: "a", name: "Ana", loved: ["napa-cab", "malbec"], hated: ["sancerre"] };
const white: Person = { id: "b", name: "Ben", loved: ["sancerre", "riesling-dry"], hated: ["napa-cab"] };
const evening = (over: Partial<Evening> = {}): Evening => ({ present: ["a", "b"], dishes: {}, glasses: { a: 2, b: 2 }, ...over });
const bottle = (over: Partial<Bottle>): Bottle => ({
  id: "x", name: "Test", styleId: "chianti", date: "2026-01-01", where: "home", drinkers: ["a", "b"], ratings: {}, ...over,
});
const guess = (p: Person, history: Bottle[], style: string) => predict(learnTaste(p, history), styleOf(style).traits);

describe("taste", () => {
  it("generalises from loved and hated wines", () => {
    expect(guess(red, [], "zinfandel").score).toBeGreaterThan(guess(red, [], "chablis").score + 1);
    expect(guess(white, [], "chablis").score).toBeGreaterThan(guess(white, [], "zinfandel").score + 1);
  });
  it("gets more certain with ratings", () => {
    const h = [bottle({ ratings: { a: { score: 4 }, b: { score: 3 } } })];
    expect(guess(red, h, "chianti").sd).toBeLessThan(guess(red, [], "chianti").sd);
  });
  it("'too oaky' counts against oak beyond the score itself", () => {
    const rated = (word?: string) => [bottle({ styleId: "rioja", ratings: { a: { score: 3, word }, b: { score: 3 } } })];
    expect(guess(red, rated("oaky"), "ca-chard").score).toBeLessThan(guess(red, rated(), "ca-chard").score);
  });
  it("ignores a bottle until everyone has rated it", () => {
    const half = [bottle({ ratings: { a: { score: 1 } } })];
    expect(learnTaste(red, half)).toEqual(learnTaste(red, []));
  });
  it("measures habit and accuracy from shared, fully rated bottles", () => {
    const p = progress([red, white], [
      bottle({ id: "1", ratings: { a: { score: 4 }, b: { score: 3 } } }),
      bottle({ id: "2", ratings: { a: { score: 4 } } }),
      bottle({ id: "3", drinkers: ["a"], ratings: { a: { score: 5 } } }),
    ]);
    expect(p).toMatchObject({ bottles: 2, bothRated: 1 });
    expect(p.modelError).toBeGreaterThan(0);
  });
});

describe("recommend", () => {
  it("returns distinct picks that are on the list and within budget", () => {
    const { picks, plans } = recommend(SAMPLE_LIST, [red, white], evening({ budget: 60 }), []);
    const ids = picks.map((p) => p.scored.item.id);
    expect(picks[0]?.kind).toBe("safe");
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of picks) {
      expect(SAMPLE_LIST).toContain(p.scored.item);
      expect(p.scored.item.bottle).toBeLessThanOrEqual(60);
    }
    for (const p of plans) expect(p.cost).toBeLessThanOrEqual(60);
  });
  it("avoids wines one person would hate", () => {
    const { picks } = recommend(SAMPLE_LIST, [red, white], evening(), []);
    for (const id of ["s17", "s3"]) expect(picks[0]!.scored.item.id).not.toBe(id);
    const all = scoreItems(SAMPLE_LIST, [red, white], evening(), []);
    const worst = (id: string) => Math.min(...all.find((s) => s.item.id === id)!.people.map((p) => p.score));
    expect(worst(picks[0]!.scored.item.id)).toBeGreaterThan(worst("s17"));
  });
  it("doesn't oversell when tastes clash", () => {
    const { picks } = recommend(SAMPLE_LIST, [red, white], evening({ dishes: { a: "steak", b: "fish" } }), []);
    expect(picks[0]!.title).toBe("Best compromise");
    const value = picks.find((p) => p.kind === "value");
    if (value) {
      expect(value.scored.item.bottle).toBeLessThanOrEqual(picks[0]!.scored.item.bottle!);
      const low = (p: typeof value) => Math.min(...p.scored.people.map((x) => x.score));
      expect(low(value)).toBeGreaterThanOrEqual(Math.min(3, low(picks[0]!)));
    }
  });
  it("works solo", () => {
    const { picks } = recommend(SAMPLE_LIST, [red, white], evening({ present: ["a"] }), []);
    expect(picks[0]!.scored.people).toHaveLength(1);
    expect(styleOf(picks[0]!.scored.item.styleId).color).toBe("red");
  });
  it("prefers separate glasses when tastes and dishes clash", () => {
    const { recommended } = recommend(SAMPLE_LIST, [red, white], evening({ dishes: { a: "steak", b: "fish" }, glasses: { a: 1, b: 1 } }), []);
    expect(recommended?.kind).toBe("glasses");
  });
  it("prefers a bottle when tastes match and thirst is high", () => {
    const twin = { ...red, id: "b", name: "Bea" };
    const { recommended, plans } = recommend(SAMPLE_LIST, [red, twin], evening({ glasses: { a: 3, b: 2 }, budget: 60 }), []);
    expect(recommended?.kind).toBe("bottle");
    expect(plans.find((p) => p.kind === "bottle")?.leftover).toBe(0);
  });
  it("tops up with glasses when a bottle isn't enough", () => {
    const { plans } = recommend(SAMPLE_LIST, [red, white], evening({ glasses: { a: 3, b: 3 } }), []);
    expect(plans.find((p) => p.kind === "bottle")!.lines[1]).toMatch(/^Plus 1 glass of/);
  });
  it("never offers a half plus glasses that costs as much as a bottle", () => {
    for (const a of [1, 2, 3]) for (const b of [1, 2, 3]) {
      const { plans } = recommend(SAMPLE_LIST, [red, white], evening({ glasses: { a, b } }), []);
      const half = plans.find((p) => p.kind === "half");
      const full = plans.find((p) => p.kind === "bottle");
      if (half && half.lines.length > 1) expect(half.cost).toBeLessThan(full!.cost);
    }
  });
  it("never claims value without shop prices", () => {
    const blind = SAMPLE_LIST.map(({ retail: _, ...i }) => i);
    const { picks } = recommend(blind, [red, white], evening(), []);
    expect(picks.map((p) => p.title)).not.toContain("Best value");
  });
  it("handles an empty list, nobody present, and an impossible budget", () => {
    expect(recommend([], [red], evening(), [])).toEqual({ picks: [], plans: [] });
    expect(recommend(SAMPLE_LIST, [red], evening({ present: [] }), [])).toEqual({ picks: [], plans: [] });
    expect(recommend(SAMPLE_LIST, [red, white], evening({ budget: 5 }), [])).toEqual({ picks: [], plans: [] });
  });
});
