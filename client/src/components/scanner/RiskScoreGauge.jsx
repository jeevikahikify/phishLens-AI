const GAUGE_COLORS = {
  'Low Risk': {
    bar: 'bg-emerald-500',
    text: 'text-emerald-400',
  },
  Suspicious: {
    bar: 'bg-amber-500',
    text: 'text-amber-400',
  },
  'High Risk': {
    bar: 'bg-rose-500',
    text: 'text-rose-400',
  },
};

const RiskScoreGauge = ({ score = 0, classification = 'Low Risk' }) => {
  const safeScore = Math.min(100, Math.max(0, Number(score) || 0));
  const palette = GAUGE_COLORS[classification] || GAUGE_COLORS['Low Risk'];

  return (
    <div className="rounded-xl border border-navy-700/80 bg-navy-950/70 p-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Heuristic Risk Score
          </span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className={`font-mono text-3xl font-bold ${palette.text}`}>
              {safeScore}
            </span>
            <span className="font-mono text-sm text-slate-400">/ 100</span>
          </div>
        </div>
        <span className="text-xs text-slate-400">
          Thresholds: 0–29 Low · 30–69 Suspicious · 70–100 High
        </span>
      </div>

      <div
        className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-navy-800"
        role="progressbar"
        aria-valuenow={safeScore}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Risk score ${safeScore} out of 100`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${palette.bar}`}
          style={{ width: `${safeScore}%` }}
        />
      </div>
    </div>
  );
};

export default RiskScoreGauge;
