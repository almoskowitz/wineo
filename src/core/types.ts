export const TRAITS = ["body", "acid", "tannin", "oak", "fruit", "funk"] as const;
export type Trait = (typeof TRAITS)[number];
/** Each trait runs from -1 (very little) to 1 (a lot). */
export type Traits = Record<Trait, number>;

export interface Style {
  id: string;
  label: string;
  color: "red" | "white" | "rosé" | "sparkling" | "orange";
  traits: Traits;
}

export interface MenuItem {
  id: string;
  name: string;
  styleId: string;
  bottle?: number;
  half?: number;
  glass?: number;
  /** Typical shop price range. Missing means unknown, and the UI must say so. */
  retail?: { low: number; high: number };
  /** Set when the reader wasn't sure of this line. */
  needsCheck?: string;
}

export interface Person {
  id: string;
  name: string;
  loved: string[];
  hated: string[];
}

export interface Rating {
  score: number;
  word?: string;
}

export interface Bottle {
  id: string;
  name: string;
  styleId: string;
  date: string;
  where: "restaurant" | "home";
  drinkers: string[];
  ratings: Record<string, Rating>;
}

export interface Evening {
  present: string[];
  dishes: Record<string, string>;
  glasses: Record<string, number>;
  /** Most to spend on wine in total, before tax and tip. */
  budget?: number;
}
