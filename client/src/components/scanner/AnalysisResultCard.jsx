import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Link2,
  MailWarning,
  ShieldCheck,
} from 'lucide-react';
import RiskBadge from '../common/RiskBadge';
import RiskScoreGauge from './RiskScoreGauge';

const SEVERITY_STYLES = {
  low: 'border-slate-600/50 bg-slate-800/70 text-slate-300',
  medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  high: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

const formatTimestamp = (iso) => {
  if (!iso) return 'Just now';
  return new Date(iso).toLocaleString();
};

const AnalysisResultCard = ({ scan, showSuccessBanner = false }) => {
  if (!scan) return null;

  const indicators = Array.isArray(scan.indicators) ? scan.indicators : [];
  const recommendations = Array.isArray(scan.recommendations) ? scan.recommendations : [];

  return (
    <div className="space-y-5 rounded-xl border border-navy-700/80 bg-navy-900/95 p-5 sm:p-6">
      {showSuccessBanner && (
        <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Scan completed and saved to MongoDB history.
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-navy-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-navy-700 bg-navy-800 px-2.5 py-1 text-xs font-semibold uppercase text-slate-200">
            {scan.type === 'url' ? (
              <Link2 className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
            ) : (
              <MailWarning className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            )}
            {scan.type === 'url' ? 'URL Analysis' : 'Message Analysis'}
          </span>
          <RiskBadge classification={scan.classification} />
        </div>
        <span className="text-xs text-slate-400">
          Analyzed: {formatTimestamp(scan.createdAt)}
        </span>
      </div>

      {/* Submitted Input (rendered safely as plain text, never as a clickable link) */}
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Submitted {scan.type === 'url' ? 'URL (Not Visited)' : 'Message'}
        </p>
        <div className="mt-1.5 max-h-36 overflow-y-auto break-all rounded-lg border border-navy-700 bg-navy-950 p-3 font-mono text-xs leading-relaxed text-slate-200">
          {scan.input}
        </div>
      </div>

      {/* Risk Score Bar */}
      <RiskScoreGauge score={scan.riskScore} classification={scan.classification} />

      {/* Explanation */}
      <div className="rounded-xl border border-navy-700/70 bg-navy-800/40 p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Analysis Summary
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
          {scan.explanation}
        </p>
      </div>

      {/* Detected Indicators */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">
            Detected Indicators ({indicators.length})
          </h3>
        </div>

        {indicators.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-200">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>
              No suspicious heuristic indicators were detected in this input.
            </span>
          </div>
        ) : (
          <ul className="space-y-3">
            {indicators.map((indicator) => (
              <li
                key={indicator.code}
                className="rounded-xl border border-navy-700/80 bg-navy-950/60 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className={`h-4 w-4 shrink-0 ${
                        indicator.severity === 'high'
                          ? 'text-rose-400'
                          : indicator.severity === 'medium'
                            ? 'text-amber-400'
                            : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-white">
                      {indicator.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded border border-navy-700 bg-navy-800 px-2 py-0.5 text-[11px] text-slate-300">
                      {indicator.category}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-medium uppercase ${
                        SEVERITY_STYLES[indicator.severity] || SEVERITY_STYLES.low
                      }`}
                    >
                      {indicator.severity} · +{indicator.points}
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {indicator.explanation}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="space-y-2.5 rounded-xl border border-blue-500/20 bg-blue-950/20 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            Recommended Actions
          </h3>
          <ul className="space-y-1.5 text-sm text-slate-200">
            {recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Heuristic Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-lg border border-navy-700/80 bg-navy-950/80 p-3.5 text-xs leading-relaxed text-slate-400">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
        <p>
          {scan.disclaimer ||
            'Heuristic analysis evaluates observable structural and linguistic indicators only and does not guarantee security verdicts.'}
        </p>
      </div>
    </div>
  );
};

export default AnalysisResultCard;
