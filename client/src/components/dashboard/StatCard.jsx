const ACCENT_MAP = {
  blue: 'border-blue-500/25 bg-blue-500/10 text-blue-400',
  emerald: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
  amber: 'border-amber-500/25 bg-amber-500/10 text-amber-400',
  rose: 'border-rose-500/25 bg-rose-500/10 text-rose-400',
  cyan: 'border-cyan-500/25 bg-cyan-500/10 text-cyan-400',
  indigo: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-400',
};

const StatCard = ({ title, value, subtitle, Icon, accent = 'blue' }) => {
  const iconStyle = ACCENT_MAP[accent] || ACCENT_MAP.blue;

  return (
    <div className="rounded-xl border border-navy-700/80 bg-navy-900/90 p-5 transition-colors hover:border-navy-600">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1.5 text-xs text-slate-400">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className={`rounded-lg border p-2.5 ${iconStyle}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
