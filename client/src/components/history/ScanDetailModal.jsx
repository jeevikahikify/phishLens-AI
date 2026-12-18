import { useEffect } from 'react';
import { X } from 'lucide-react';
import AnalysisResultCard from '../scanner/AnalysisResultCard';
import { ErrorState, LoadingState } from '../common/StateMessage';

const ScanDetailModal = ({ isOpen, scan, loading, error, onClose }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Scan details"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-navy-700 bg-navy-950 p-4 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Scan Details</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details modal"
            className="rounded-lg border border-navy-700 bg-navy-900 p-1.5 text-slate-300 transition-colors hover:bg-navy-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <LoadingState message="Loading scan record details..." />
        ) : error ? (
          <ErrorState message={error} />
        ) : (
          <AnalysisResultCard scan={scan} />
        )}
      </div>
    </div>
  );
};

export default ScanDetailModal;
