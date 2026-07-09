import { pct } from "@/lib/progress";

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const p = pct(done, total);
  const left = Math.max(total - done, 0);
  return (
    <div className="progress-block">
      <div className="bar">
        <span
          className={p === 100 ? "fill full" : "fill"}
          style={{ width: `${p}%` }}
        />
      </div>
      <div className="progress-meta">
        <span className="pct">{p}%</span>
        <span className="muted">
          {done}/{total} done{left > 0 ? ` · ${left} left` : ""}
        </span>
      </div>
    </div>
  );
}
