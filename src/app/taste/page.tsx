"use client";
import { nameOf, useStore } from "@/components/store";
import { StyleSelect } from "@/components/style-select";
import { styleOf } from "@/core/styles";
import type { Person } from "@/core/types";

export default function Taste() {
  const { state, update } = useStore();
  const edit = (id: string, change: Partial<Person>) =>
    update({ people: state.people.map((p) => (p.id === id ? { ...p, ...change } : p)) });

  return (
    <>
      <h1>What do you each like?</h1>
      <p className="lede">Two or three of each is plenty. Ratings teach us the rest.</p>
      {state.people.map((p) => (
        <section key={p.id} className={`person person-${p.id}`}>
          <label>Name<input value={p.name} placeholder={nameOf(p, state.people)} onChange={(e) => edit(p.id, { name: e.target.value })} /></label>
          {(["loved", "hated"] as const).map((kind) => (
            <div key={kind}>
              <label>{kind === "loved" ? "Loves" : "Can’t stand"}
                <StyleSelect value="" placeholder="Add a wine"
                  onChange={(id) => {
                    if (!id) return;
                    const other = kind === "loved" ? "hated" : "loved";
                    edit(p.id, { [kind]: [...new Set([...p[kind], id])], [other]: p[other].filter((x) => x !== id) });
                  }} />
              </label>
              <div className="chips">
                {p[kind].map((id) => (
                  <button key={id} className="chip" aria-label={`Remove ${styleOf(id).label}`} onClick={() => edit(p.id, { [kind]: p[kind].filter((x) => x !== id) })}>
                    {styleOf(id).label} <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
      <p className="muted">Everything stays in this browser on this device. Clearing your browser data erases it.</p>
    </>
  );
}
