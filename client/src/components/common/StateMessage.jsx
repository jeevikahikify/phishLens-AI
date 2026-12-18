import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';

export const LoadingState = ({ message = 'Loading data...' }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-navy-700 bg-navy-900/70 px-6 py-12 text-center">
    <Loader2 className="h-8 w-8 animate-spin text-blue-400" aria-hidden="true" />
    <p className="mt-3 text-sm text-slate-300">{message}</p>
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div
    role="alert"
    className="flex flex-col items-start justify-between gap-4 rounded-xl border border-rose-500/30 bg-rose-950/20 p-5 sm:flex-row sm:items-center"
  >
    <div className="flex items-start gap-3">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
      <div>
        <h3 className="text-sm font-semibold text-rose-200">Unable to load data</h3>
        <p className="mt-0.5 text-sm text-rose-300/90">{message}</p>
      </div>
    </div>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/15 px-3.5 py-2 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/25"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        Retry
      </button>
    )}
  </div>
);

export const EmptyState = ({
  title = 'No scans recorded yet',
  description = 'Run a URL or message scan to see analysis results here.',
  action,
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-navy-700 bg-navy-900/50 px-6 py-12 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-800 text-blue-400">
      <Inbox className="h-6 w-6" aria-hidden="true" />
    </div>
    <h3 className="mt-4 text-sm font-semibold text-slate-200">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-slate-400">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
