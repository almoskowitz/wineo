import type { Style, Traits } from "./types";

const t = (body: number, acid: number, tannin: number, oak: number, fruit: number, funk: number): Traits => ({
  body, acid, tannin, oak, fruit, funk,
});

// Hand-set typical profiles. A starting point, not measurements: individual bottles vary.
export const STYLES: Style[] = [
  { id: "napa-cab", label: "Napa Cabernet", color: "red", traits: t(0.9, -0.2, 0.7, 0.8, 0.7, -0.8) },
  { id: "bordeaux", label: "Red Bordeaux", color: "red", traits: t(0.6, 0.2, 0.8, 0.5, 0, -0.2) },
  { id: "malbec", label: "Argentine Malbec", color: "red", traits: t(0.7, -0.1, 0.4, 0.4, 0.8, -0.7) },
  { id: "syrah", label: "Northern Rhône Syrah", color: "red", traits: t(0.6, 0.3, 0.5, 0.1, 0.1, 0.4) },
  { id: "gsm", label: "Côtes du Rhône", color: "red", traits: t(0.5, 0, 0.3, -0.2, 0.5, 0) },
  { id: "zinfandel", label: "Zinfandel", color: "red", traits: t(0.8, -0.2, 0.2, 0.4, 1, -0.7) },
  { id: "rioja", label: "Rioja Reserva", color: "red", traits: t(0.4, 0.3, 0.4, 0.8, 0.1, 0.1) },
  { id: "chianti", label: "Chianti Classico", color: "red", traits: t(0.3, 0.7, 0.6, 0, 0.1, 0.1) },
  { id: "barolo", label: "Barolo", color: "red", traits: t(0.6, 0.7, 1, 0.2, -0.1, 0.3) },
  { id: "oregon-pinot", label: "Oregon Pinot Noir", color: "red", traits: t(-0.2, 0.4, -0.3, 0.1, 0.5, -0.2) },
  { id: "burgundy", label: "Red Burgundy", color: "red", traits: t(-0.2, 0.6, 0, 0.2, 0.1, 0.3) },
  { id: "beaujolais", label: "Beaujolais", color: "red", traits: t(-0.5, 0.5, -0.5, -0.8, 0.6, 0) },
  { id: "natural-red", label: "Natural light red", color: "red", traits: t(-0.5, 0.7, -0.5, -0.9, 0.4, 0.9) },
  { id: "ca-chard", label: "Oaky California Chardonnay", color: "white", traits: t(0.5, -0.3, -0.9, 0.9, 0.5, -0.7) },
  { id: "chablis", label: "Chablis", color: "white", traits: t(-0.3, 0.8, -1, -0.7, -0.4, -0.2) },
  { id: "white-burgundy", label: "White Burgundy", color: "white", traits: t(0.2, 0.5, -0.9, 0.5, 0, 0) },
  { id: "sancerre", label: "Sancerre", color: "white", traits: t(-0.5, 0.8, -1, -0.9, 0, -0.3) },
  { id: "nz-sauv", label: "New Zealand Sauvignon Blanc", color: "white", traits: t(-0.5, 0.7, -1, -0.9, 0.7, -0.6) },
  { id: "riesling-dry", label: "Dry Riesling", color: "white", traits: t(-0.5, 0.9, -1, -1, 0.4, -0.1) },
  { id: "pinot-grigio", label: "Pinot Grigio", color: "white", traits: t(-0.7, 0.3, -1, -0.9, 0, -0.8) },
  { id: "chenin", label: "Chenin Blanc", color: "white", traits: t(0, 0.8, -0.9, -0.3, 0.3, 0.3) },
  { id: "albarino", label: "Albariño", color: "white", traits: t(-0.4, 0.7, -1, -0.9, 0.4, -0.4) },
  { id: "provence-rose", label: "Provence rosé", color: "rosé", traits: t(-0.6, 0.4, -0.9, -1, 0.2, -0.7) },
  { id: "champagne", label: "Champagne", color: "sparkling", traits: t(-0.2, 0.9, -0.9, -0.2, -0.1, 0.1) },
  { id: "prosecco", label: "Prosecco", color: "sparkling", traits: t(-0.7, 0.4, -1, -1, 0.5, -0.8) },
  { id: "orange", label: "Orange wine", color: "orange", traits: t(0.1, 0.5, 0.2, -0.6, 0, 0.9) },
];

const byId = new Map(STYLES.map((s) => [s.id, s]));

export function styleOf(id: string): Style {
  const s = byId.get(id);
  if (!s) throw new Error(`Unknown wine style: ${id}`);
  return s;
}
