/** One 1–5 line carrying a dot per person, so agreement is visible as closeness. */
export function ScoreLine({ scores }: { scores: { id: string; name: string; score: number }[] }) {
  const pos = (s: number) => `${((s - 1) / 4) * 100}%`;
  const all = scores.map((s) => s.score);
  const lo = Math.min(...all), hi = Math.max(...all);
  const flip = scores.length > 1 && scores[0]!.score > scores[1]!.score;
  return (
    <div className="score">
      <div className="score-names">
        {scores.map((s) => <span key={s.id} className={`who who-${s.id}`}>{s.name} <b>{s.score.toFixed(1)}</b></span>)}
      </div>
      <div className="track" aria-hidden="true">
        <span className={flip ? "gap flip" : "gap"} style={{ left: pos(lo), width: `${((hi - lo) / 4) * 100}%` }} />
        {scores.map((s) => <span key={s.id} className={`dot dot-${s.id}`} style={{ left: pos(s.score) }} />)}
      </div>
    </div>
  );
}
