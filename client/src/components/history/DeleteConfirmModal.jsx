import { Loader2, Trash2, X } from 'lucide-react';

const DeleteConfirmModal = ({ scan, deleting, error, onCancel, onConfirm }) => {
  if (!scan) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={deleting ? undefined : onCancel}
      role="dialog"
      aria-modal="true"
      aria-label="Confirm scan deletion"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-navy-700 bg-navy-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-rose-400">
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Delete Scan Record
              </h2>
              <p className="text-xs text-slate-400">
                This action permanently removes the record from MongoDB.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Cancel deletion"
            className="rounded-lg p-1 text-slate-400 hover:bg-navy-800 hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-lg border border-navy-700 bg-navy-950 p-3">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {scan.type} · {scan.classification} ({scan.riskScore}/100)
          </p>
          <p className="mt-1 truncate font-mono text-xs text-slate-200">
            {scan.input}
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs text-rose-400">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="rounded-lg border border-navy-700 bg-navy-800 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-navy-700 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500 disabled:opacity-60"
          >
            {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {deleting ? 'Deleting...' : 'Delete Scan'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
