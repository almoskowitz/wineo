"use client";
import { useState } from "react";
import { ScoreLine } from "@/components/score-line";
import { nameOf, newId, today, useStore } from "@/components/store";
import { StyleSelect } from "@/components/style-select";
import { styleOf } from "@/core/styles";
import { WORDS, isRevealed, progress } from "@/core/taste";
import type { Bottle, Rating } from "@/core/types";

export default function History() {
  const { state, update } = useStore();
  const { people, bottles } = state;
  const waiting = bottles.filter((b) => !isRevealed(b));
  const done = bottles.filter(isRevealed).sort((a, b) => b.date.localeCompare(a.date));
  const stats = progress(people, bottles);

  const save = (b: Bottle, who: string, rating: Rating) =>
    update({ bottles: bottles.map((x) => (x.id === b.id ? { ...x, ratings: { ...x.ratings, [who]: rating } } : x)) });
  const remove = (b: Bottle) => {
    if (confirm(`Remove ${b.name} and its ratings?`)) update({ bottles: bottles.filter((x) => x.id !== b.id) });
  };

  return (
    <>
      <h1>Our bottles</h1>
      {!bottles.length && <p className="lede">Rate what you drink, at home or out. Scores stay hidden until you’ve both answered.</p>}
      {waiting.map((b) => <RateCard key={b.id} bottle={b} onSave={save} onRemove={() => remove(b)} />)}
      <AddBottle />
      {done.length > 0 && <h2 className="section">Rated</h2>}
      {done.map((b) => (
        <article key={b.id} className="pick">
          <h3>{b.name}</h3>
          <p className="muted">{styleOf(b.styleId).label}, {b.where === "home" ? "at home" : "out"}, {new Date(`${b.date}T12:00`).toLocaleDateString()}</p>
          <ScoreLine scores={people.filter((p) => b.drinkers.includes(p.id)).map((p) => ({ id: p.id, name: nameOf(p, people), score: b.ratings[p.id]!.score }))} />
          <ul className="reasons">
            {people.filter((p) => b.drinkers.includes(p.id) && b.ratings[p.id]!.word).map((p) => (
              <li key={p.id}><b className={`who-${p.id}`}>{nameOf(p, people)}:</b> {WORDS.find((w) => w.id === b.ratings[p.id]!.word)?.label}</li>
            ))}
          </ul>
          <button className="inline" onClick={() => remove(b)}>Remove</button>
        </article>
      ))}
      {stats.bottles > 0 && (
        <section>
          <h2 className="section">Is it working?</h2>
          <p>You’ve both rated {stats.bothRated} of {stats.bottles} shared {stats.bottles === 1 ? "bottle" : "bottles"}.</p>
          {stats.modelError !== undefined && (
            <p>Our predictions miss by {stats.modelError.toFixed(1)} points on average. Guessing your usual score would miss by {stats.averageError!.toFixed(1)}.
              {stats.bothRated < 30 && " Too few bottles to read much into that yet."}</p>
          )}
        </section>
      )}
    </>
  );
}

function RateCard({ bottle, onSave, onRemove }: { bottle: Bottle; onSave: (b: Bottle, who: string, r: Rating) => void; onRemove: () => void }) {
  const { people } = useStore().state;
  const [who, setWho] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [word, setWord] = useState<string | undefined>();
  const drinkers = people.filter((p) => bottle.drinkers.includes(p.id));
  const rater = drinkers.find((p) => p.id === who);
  const finish = () => {
    onSave(bottle, who!, { score, ...(word && { word }) });
    setWho(null); setScore(0); setWord(undefined);
  };

  return (
    <article className="pick">
      <h3>{bottle.name}</h3>
      <p className="muted">{styleOf(bottle.styleId).label}</p>
      {!rater ? (
        <div className="row">
          {drinkers.map((p) => bottle.ratings[p.id]
            ? <p key={p.id} className="muted">{nameOf(p, people)} has rated. Pass the phone.</p>
            : <button key={p.id} onClick={() => setWho(p.id)}>Rate as {nameOf(p, people)}</button>)}
        </div>
      ) : (
        <>
          <fieldset>
            <legend>{nameOf(rater, people)}, how was it?</legend>
            <div className="scale">
              {[1, 2, 3, 4, 5].map((n) => <button key={n} aria-pressed={score === n} aria-label={`${n} out of 5`} onClick={() => setScore(n)}>{n}</button>)}
            </div>
            <p className="ends muted"><span>Never again</span><span>Loved it</span></p>
          </fieldset>
          <fieldset>
            <legend>Anything off? (optional)</legend>
            <div className="chips">
              {WORDS.map((w) => <button key={w.id} className="chip" aria-pressed={word === w.id} onClick={() => setWord(word === w.id ? undefined : w.id)}>{w.label}</button>)}
            </div>
          </fieldset>
          <button className="primary" disabled={!score} onClick={finish}>Save rating</button>
        </>
      )}
      <button className="inline" onClick={onRemove}>Remove</button>
    </article>
  );
}

function AddBottle() {
  const { state, update } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [styleId, setStyleId] = useState("");
  const [drinkers, setDrinkers] = useState(state.people.map((p) => p.id));
  if (!open) return <button onClick={() => setOpen(true)}>Add a bottle from home</button>;
  return (
    <form className="pick" onSubmit={(e) => {
      e.preventDefault();
      update({ bottles: [...state.bottles, { id: newId(), name: name.trim(), styleId, date: today(), where: "home", drinkers, ratings: {} }] });
      setOpen(false); setName(""); setStyleId("");
    }}>
      <label>What did you drink?<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label>Closest style<StyleSelect value={styleId} placeholder="Choose a style" onChange={setStyleId} /></label>
      <div className="row">
        {state.people.map((p) => (
          <label key={p.id} className="check">
            <input type="checkbox" checked={drinkers.includes(p.id)} onChange={() => setDrinkers(drinkers.includes(p.id) ? drinkers.filter((x) => x !== p.id) : [...drinkers, p.id])} />
            <span>{nameOf(p, state.people)}</span>
          </label>
        ))}
      </div>
      <button className="primary" disabled={!name.trim() || !styleId || !drinkers.length}>Add bottle</button>
    </form>
  );
}
