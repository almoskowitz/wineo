"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Bottle, Evening, MenuItem, Person } from "@/core/types";

export interface State {
  people: Person[];
  list: MenuItem[];
  evening: Evening;
  bottles: Bottle[];
}

const KEY = "wineo:v1";
const EMPTY: State = {
  people: [
    { id: "a", name: "", loved: [], hated: [] },
    { id: "b", name: "", loved: [], hated: [] },
  ],
  list: [],
  evening: { present: ["a", "b"], dishes: {}, glasses: { a: 2, b: 2 } },
  bottles: [],
};

interface Store {
  state: State;
  update: (change: Partial<State>) => void;
}
const Ctx = createContext<Store | null>(null);

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

// Everything lives in this browser for now. Swap this file for a shared backend to sync two phones.
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => setState(load()), []);
  useEffect(() => {
    if (!state) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, [state]);
  if (!state) return null;
  return (
    <Ctx.Provider value={{ state, update: (change) => setState((s) => ({ ...s!, ...change })) }}>
      {saveFailed && <p role="alert" className="alert">This browser isn’t letting Wineo save. Your changes will be lost when you close it.</p>}
      {children}
    </Ctx.Provider>
  );
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore needs StoreProvider");
  return s;
}

export const nameOf = (p: Person, people: Person[]) => p.name.trim() || `Person ${people.indexOf(p) + 1}`;
export const today = () => new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD
export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
