import type { MenuItem } from "./types";

/** Invented restaurant, producers and prices. Nothing here is real market data. */
export const SAMPLE_LIST: MenuItem[] = [
  { id: "s1", name: "Casa Lumbre Prosecco", styleId: "prosecco", glass: 12, bottle: 46, retail: { low: 14, high: 18 } },
  { id: "s2", name: "Maison Orlet Brut Champagne", styleId: "champagne", glass: 24, bottle: 118, half: 62, retail: { low: 48, high: 58 } },
  { id: "s3", name: "Domaine Verrault Sancerre", styleId: "sancerre", glass: 18, bottle: 72, half: 38, retail: { low: 28, high: 34 } },
  { id: "s4", name: "Pazo da Brisa Albariño", styleId: "albarino", glass: 14, bottle: 48, retail: { low: 18, high: 22 } },
  { id: "s5", name: "Weingut Hollerbach Dry Riesling", styleId: "riesling-dry", bottle: 54, retail: { low: 24, high: 28 } },
  { id: "s6", name: "Silver Orchard Chardonnay", styleId: "ca-chard", glass: 17, bottle: 78, retail: { low: 26, high: 32 } },
  { id: "s7", name: "Clos des Alouettes Chenin", styleId: "chenin", bottle: 58, retail: { low: 26, high: 32 } },
  { id: "s8", name: "Terra Ambra Skin-Contact White", styleId: "orange", glass: 16, bottle: 64, retail: { low: 25, high: 30 } },
  { id: "s9", name: "Mas Sereine Rosé", styleId: "provence-rose", glass: 14, bottle: 54, retail: { low: 17, high: 22 } },
  { id: "s10", name: "Domaine Pierrefeu Beaujolais-Villages", styleId: "beaujolais", glass: 14, bottle: 52, retail: { low: 20, high: 25 } },
  { id: "s11", name: "Foxglove Hill Pinot Noir", styleId: "oregon-pinot", glass: 18, bottle: 76, half: 41, retail: { low: 30, high: 36 } },
  { id: "s12", name: "Poggio Serrano Chianti Classico", styleId: "chianti", glass: 15, bottle: 56, retail: { low: 24, high: 29 } },
  { id: "s13", name: "Bodegas Altamar Rioja Reserva", styleId: "rioja", bottle: 62, retail: { low: 28, high: 33 } },
  { id: "s14", name: "Finca Dos Vientos Malbec", styleId: "malbec", glass: 14, bottle: 50, retail: { low: 15, high: 19 } },
  { id: "s15", name: "Cave Montrachier Syrah", styleId: "syrah", bottle: 84, needsCheck: "The price was smudged. It could be $64 or $84." },
  { id: "s16", name: "Cascina Belmora Barolo", styleId: "barolo", bottle: 115, retail: { low: 52, high: 62 } },
  { id: "s17", name: "Stonegate Ridge Cabernet", styleId: "napa-cab", glass: 22, bottle: 110, half: 58, retail: { low: 44, high: 54 } },
];
