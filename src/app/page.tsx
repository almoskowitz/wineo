"use client";
import Link from "next/link";
import { useState } from "react";
import { ListEditor } from "@/components/list-editor";
import { ScoreLine } from "@/components/score-line";
import { nameOf, newId, today, useStore } from "@/components/store";
import { DISHES } from "@/core/food";
import { recommend, type Pick } from "@/core/recommend";
import { SAMPLE_LIST } from "@/core/sample";
import { styleOf } from "@/core/styles";
import type { Evening } from "@/core/types";

type Step = "list" | "table" | "picks";

export default function Tonight() {
  const { state, update } = useStore();
  const [step, setStep] = useState<Step>("list");
  const go = (s: Step) => { setStep(s); window.scrollTo(0, 0); };

  if (!state.list.length) {
    return (
      <>
        <h1>Find the bottle you’ll both like</h1>
        <p className="lede">Start with the restaurant’s list. Photo scanning comes next; for now, try the made-up sample.</p>
        <button className="primary" onClick={() => update({ list: SAMPLE_LIST })}>Open the sample list</button>
        <button onClick={() => update({ list: [{ id: newId(), name: "", styleId: "gsm" }] })}>Type in a list</button>
      </>
    );
  }
  if (step === "list") return <ListEditor onDone={() => go("table")} />;
  if (step === "table") return <Table onBack={() => go("list")} onDone={() => go("picks")} />;
  return <Picks onBack={() => go("table")} />;
}

function Table({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const { state, update } = useStore();
  const { people, evening } = state;
  const set = (change: Partial<Evening>) => update({ evening: { ...evening, ...change } });
  const untaught = people.filter((p) => evening.present.includes(p.id) && !p.loved.length && !p.hated.length);

  return (
    <>
      <button className="back" onClick={onBack}>Back to the list</button>
      <h1>Who’s drinking?</h1>
      {people.map((p) => {
        const here = evening.present.includes(p.id);
        const name = nameOf(p, people);
        return (
          <section key={p.id} className={`person person-${p.id}`}>
            <label className="check">
              <input type="checkbox" checked={here} onChange={() => set({ present: people.map((x) => x.id).filter((id) => (id === p.id ? !here : evening.present.includes(id))) })} />
              <span>{name}</span>
            </label>
            {here && (
              <div className="row">
                <label>Eating
                  <select value={evening.dishes[p.id] ?? "none"} onChange={(e) => set({ dishes: { ...evening.dishes, [p.id]: e.target.value } })}>
                    {DISHES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                  </select>
                </label>
                <label>Glasses
                  <select value={evening.glasses[p.id] ?? 2} onChange={(e) => set({ glasses: { ...evening.glasses, [p.id]: Number(e.target.value) } })}>
                    {[1, 2, 3].map((n) => <option key={n}>{n}</option>)}
                  </select>
                </label>
              </div>
            )}
          </section>
        );
      })}
      <label>Most to spend on wine tonight, in dollars (optional)
        <input type="number" inputMode="numeric" min={1} placeholder="No limit" value={evening.budget ?? ""}
          onChange={(e) => set({ budget: Number(e.target.value) > 0 ? Number(e.target.value) : undefined })} />
      </label>
      {untaught.length > 0 && (
        <p className="note">We don’t know what {untaught.map((p) => nameOf(p, people)).join(" or ")} likes yet. <Link href="/taste">Add a few wines</Link> for better picks.</p>
      )}
      <button className="primary" disabled={!evening.present.length} onClick={onDone}>Show our picks</button>
    </>
  );
}

function Picks({ onBack }: { onBack: () => void }) {
  const { state, update } = useStore();
  const [ordered, setOrdered] = useState<string | null>(null);
  const people = state.people.map((p) => ({ ...p, name: nameOf(p, state.people) }));
  // Half-typed lines can't be ordered, so leave them out.
  const items = state.list.filter((i) => i.name.trim());
  const { picks, plans, recommended, planWhy } = recommend(items, people, state.evening, state.bottles);

  const order = ({ scored: { item } }: Pick) => {
    update({
      bottles: [...state.bottles, { id: newId(), name: item.name, styleId: item.styleId, date: today(), where: "restaurant", drinkers: state.evening.present, ratings: {} }],
    });
    setOrdered(item.id);
  };

  return (
    <>
      <button className="back" onClick={onBack}>Change tonight’s details</button>
      <h1>Tonight’s picks</h1>
      {!picks.length && !plans.length && <p className="lede">Nothing on this list fits that budget. Raise it, or check that the prices are right.</p>}
      {picks.map((p) => {
        const { item, markup, people: scores } = p.scored;
        return (
          <article key={item.id} className="pick">
            <h2>{p.title}</h2>
            <div className="wine"><h3>{item.name}</h3><span className="price">${item.bottle}</span></div>
            <p className="muted">{styleOf(item.styleId).label}. {p.why}</p>
            <ScoreLine scores={scores.map((s) => ({ id: s.person.id, name: s.person.name, score: s.score }))} />
            <ul className="reasons">
              {scores.map((s) => <li key={s.person.id}><b className={`who-${s.person.id}`}>{s.person.name}:</b> {s.reason}</li>)}
            </ul>
            <p className="muted">
              {markup && item.retail ? `${markup.toFixed(1)}× the shop price of $${item.retail.low}–${item.retail.high}.` : "Shop price unknown."}
              {item.needsCheck && <strong className="warn"> {item.needsCheck}</strong>}
            </p>
            {ordered === item.id
              ? <p className="note" role="status">Saved. <Link href="/history">Rate it together</Link> when you’ve tried it.</p>
              : <button disabled={ordered !== null} onClick={() => order(p)}>We ordered this</button>}
          </article>
        );
      })}
      {plans.length > 0 && (
        <section>
          <h2 className="section">Bottle or glasses?</h2>
          <p className="muted">{planWhy} Assumes 5 glasses to a bottle. Tax and tip not included.</p>
          <ul className="plans">
            {plans.map((plan) => (
              <li key={plan.kind} className={plan === recommended ? "chosen" : undefined}>
                <div>
                  {plan === recommended && <b className="tag">Our suggestion</b>}
                  {plan.lines.map((l) => <div key={l}>{l}</div>)}
                  <span className="muted">
                    Expected score {plan.enjoyment.toFixed(1)}
                    {plan.leftover > 0 && `, with ${plan.leftover} ${plan.leftover === 1 ? "glass" : "glasses"} left over`}
                  </span>
                </div>
                <span className="price">${plan.cost}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
