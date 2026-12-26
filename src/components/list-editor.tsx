"use client";
import { useState } from "react";
import { SAMPLE_LIST } from "@/core/sample";
import { styleOf } from "@/core/styles";
import type { MenuItem } from "@/core/types";
import { newId, useStore } from "./store";
import { StyleSelect } from "./style-select";

const PRICES = [["glass", "Glass"], ["half", "Half"], ["bottle", "Bottle"]] as const;

export function ListEditor({ onDone }: { onDone: () => void }) {
  const { state, update } = useStore();
  const [open, setOpen] = useState<string | null>(state.list.find((i) => !i.name)?.id ?? null);
  const isSample = state.list.some((i) => SAMPLE_LIST.some((s) => s.id === i.id));
  const unsure = state.list.filter((i) => i.needsCheck).length;
  const usable = state.list.some((i) => i.name.trim() && (i.bottle || i.glass || i.half));

  const edit = (id: string, change: Partial<MenuItem>) =>
    update({ list: state.list.map((i) => (i.id === id ? { ...i, ...change } : i)) });
  const add = () => {
    const id = newId();
    update({ list: [...state.list, { id, name: "", styleId: "gsm" }] });
    setOpen(id);
  };

  return (
    <>
      <h1>Check the list</h1>
      <p className="lede">
        {isSample && "This is a made-up restaurant with made-up prices. "}
        {unsure ? `${unsure} ${unsure === 1 ? "line needs" : "lines need"} a second look. ` : ""}Tap a wine to fix it.
      </p>
      <ul className="menu">
        {state.list.map((item) => (
          <li key={item.id}>
            <button className="line" aria-expanded={open === item.id} onClick={() => setOpen(open === item.id ? null : item.id)}>
              <span>{item.name || "New wine"}<small>{styleOf(item.styleId).label}</small></span>
              <span className="price">{[item.glass, item.half, item.bottle].filter(Boolean).map((p) => `$${p}`).join(" / ") || "No price"}</span>
            </button>
            {item.needsCheck && (
              <p className="warn">{item.needsCheck} <button className="inline" onClick={() => edit(item.id, { needsCheck: undefined })}>${item.bottle} is right</button></p>
            )}
            {open === item.id && (
              <div className="edit">
                <label>Name<input value={item.name} onChange={(e) => edit(item.id, { name: e.target.value })} /></label>
                <label>Closest style<StyleSelect value={item.styleId} onChange={(styleId) => edit(item.id, { styleId })} /></label>
                <div className="row">
                  {PRICES.map(([k, label]) => (
                    <label key={k}>{label} $
                      <input type="number" inputMode="decimal" min={0} value={item[k] ?? ""}
                        onChange={(e) => edit(item.id, { [k]: Number(e.target.value) > 0 ? Number(e.target.value) : undefined, needsCheck: undefined })} />
                    </label>
                  ))}
                </div>
                <button className="inline" onClick={() => update({ list: state.list.filter((i) => i.id !== item.id) })}>Remove this wine</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <button onClick={add}>Add a wine</button>
      <button className="primary" disabled={!usable} onClick={onDone}>The list looks right</button>
      <button className="inline" onClick={() => { if (confirm("Clear this list? Your tastes and ratings stay.")) update({ list: [] }); }}>Start a different list</button>
    </>
  );
}
