import { TRAITS, type Traits } from "./types";

export interface Dish {
  id: string;
  label: string;
  /** What the dish rewards (+) or punishes (-) in a wine. */
  wants: Partial<Traits>;
}

export const DISHES: Dish[] = [
  { id: "none", label: "Not sure yet", wants: {} },
  { id: "steak", label: "Steak or lamb", wants: { body: 0.5, tannin: 0.5 } },
  { id: "poultry", label: "Chicken or duck", wants: { acid: 0.3, tannin: -0.1, fruit: 0.2 } },
  { id: "pork", label: "Pork", wants: { acid: 0.3, fruit: 0.3 } },
  { id: "fish", label: "Fish", wants: { body: -0.2, acid: 0.4, tannin: -0.5 } },
  { id: "shellfish", label: "Shellfish or oysters", wants: { body: -0.3, acid: 0.5, tannin: -0.5, oak: -0.3 } },
  { id: "tomato", label: "Pizza or tomato pasta", wants: { acid: 0.6, oak: -0.2 } },
  { id: "creamy", label: "Creamy or cheesy", wants: { acid: 0.4, body: 0.3, tannin: -0.2 } },
  { id: "vegetables", label: "Vegetables or mushrooms", wants: { acid: 0.3, tannin: -0.3, funk: 0.2 } },
  { id: "spicy", label: "Spicy", wants: { fruit: 0.4, tannin: -0.5, oak: -0.3 } },
];

/** Food shifts a predicted score by at most this much, so it can't outvote a strong dislike. */
const MAX_SHIFT = 0.6;

export function foodShift(dishId: string | undefined, traits: Traits): number {
  const dish = DISHES.find((d) => d.id === dishId);
  if (!dish) return 0;
  const raw = TRAITS.reduce((sum, k) => sum + (dish.wants[k] ?? 0) * traits[k], 0);
  return Math.max(-1, Math.min(1, raw)) * MAX_SHIFT;
}
