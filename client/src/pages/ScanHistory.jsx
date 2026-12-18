import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Link2,
  MailWarning,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import useScanHistory from '../hooks/useScanHistory';
import RiskBadge from '../components/common/RiskBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateMessage';
import HistoryFilters from '../components/history/HistoryFilters';
import ScanDetailModal from '../components/history/ScanDetailModal';
import DeleteConfirmModal from '../components/history/DeleteConfirmModal';

const formatDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const ScanHistory = () => {
  const {
    scans,
    pagination,
    filters,
    loading,
    error,
    refetch,
    updateFilter,
    resetFilters,
    detailOpen,
    detailScan,
    detailLoading,
    detailError,
    openScanDetails,
    closeScanDetails,
    deleting,
    deleteError,
    setDeleteError,
    removeScan,
  } = useScanHistory();

  const [searchDraft, setSearchDraft] = useState(filters.search);
  const [scanToDelete, setScanToDelete] = useState(null);

  // Debounce search text so API isn't called on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchDraft !== filters.search) {
        updateFilter({ search: searchDraft });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchDraft, filters.search, updateFilter]);

  const handleResetAll = () => {
    setSearchDraft('');
    resetFilters();
  };

  const handleConfirmDelete = async () => {
    if (!scanToDelete) return;
    const deleted = await removeScan(scanToDelete._id);
    if (deleted) {
      setScanToDelete(null);
    }
  };

  const hasActiveFilters = Boolean(
    searchDraft || filters.type || filters.classification
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Scan History</h1>
          <p className="mt-1 text-sm text-slate-400">
            Search, filter, inspect full indicators, and manage stored phishing scans.
          </p>
        </div>

        <button
          type="button"
          onClick={refetch}
          disabled={loading}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-navy-700 bg-navy-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-navy-800 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>

      {/* Search & Filters */}
      <HistoryFilters
        searchValue={searchDraft}
        onSearchChange={setSearchDraft}
        typeValue={filters.type}
        onTypeChange={(val) => updateFilter({ type: val })}
        classificationValue={filters.classification}
        onClassificationChange={(val) => updateFilter({ classification: val })}
        onReset={handleResetAll}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Content States */}
      {loading ? (
        <LoadingState message="Loading scan history..." />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : scans.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching scans found' : 'No scan history yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting or clearing your search and filter criteria.'
              : 'Run a URL or message scan to store results in MongoDB.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetAll}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Clear Filters
              </button>
            ) : (
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  to="/url-scanner"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Scan a URL
                </Link>
                <Link
                  to="/message-scanner"
                  className="rounded-lg border border-navy-600 bg-navy-800 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-navy-700"
                >
                  Scan a Message
                </Link>
              </div>
            )
          }
        />
      ) : (
        <>
          {/* Table / Mobile Cards */}
          <div className="overflow-hidden rounded-xl border border-navy-700/80 bg-navy-900/90">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full table-fixed text-left text-sm">
                <thead className="border-b border-navy-700 bg-navy-800/70 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="w-24 px-4 py-3.5 font-semibold">Type</th>
                    <th className="px-4 py-3.5 font-semibold">Input Preview</th>
                    <th className="w-20 px-4 py-3.5 font-semibold">Score</th>
                    <th className="w-32 px-4 py-3.5 font-semibold">Classification</th>
                    <th className="w-36 px-4 py-3.5 font-semibold">Date</th>
                    <th className="w-48 px-4 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800">
                  {scans.map((scan) => (
                    <tr
                      key={scan._id}
                      className="transition-colors hover:bg-navy-800/40"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-navy-700 bg-navy-800 px-2.5 py-1 text-xs font-medium uppercase text-slate-300">
                          {scan.type === 'url' ? (
                            <Link2 className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                          ) : (
                            <MailWarning className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                          )}
                          {scan.type}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p
                          className="truncate font-mono text-xs text-slate-200"
                          title={scan.input}
                        >
                          {scan.input}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-200">
                        {scan.riskScore} / 100
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <RiskBadge classification={scan.classification} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-400">
                        {formatDate(scan.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openScanDetails(scan._id)}
                            aria-label={`View details for ${scan.type} scan`}
                            className="inline-flex items-center gap-1 rounded-lg border border-navy-700 bg-navy-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-blue-500/40 hover:text-white"
                          >
                            <Eye className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('');
                              setScanToDelete(scan);
                            }}
                            aria-label={`Delete ${scan.type} scan`}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-navy-800 md:hidden">
              {scans.map((scan) => (
                <div key={scan._id} className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-navy-700 bg-navy-800 px-2 py-0.5 text-xs font-medium uppercase text-slate-300">
                      {scan.type}
                    </span>
                    <RiskBadge classification={scan.classification} />
                  </div>
                  <p className="truncate font-mono text-xs text-slate-200">{scan.input}</p>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono font-semibold text-slate-300">
                      Score: {scan.riskScore}/100
                    </span>
                    <span>{formatDate(scan.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openScanDetails(scan._id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-navy-700 bg-navy-800 px-3 py-1.5 text-xs font-medium text-slate-200"
                    >
                      <Eye className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError('');
                        setScanToDelete(scan);
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-navy-700/80 bg-navy-900/80 px-4 py-3 text-xs text-slate-400 sm:flex-row">
            <span>
              Showing page <strong className="text-slate-200">{pagination.page}</strong> of{' '}
              <strong className="text-slate-200">{pagination.totalPages}</strong> ({pagination.total}{' '}
              total {pagination.total === 1 ? 'record' : 'records'})
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPrevPage}
                onClick={() => updateFilter({ page: pagination.page - 1 })}
                className="inline-flex items-center gap-1 rounded-lg border border-navy-700 bg-navy-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => updateFilter({ page: pagination.page + 1 })}
                className="inline-flex items-center gap-1 rounded-lg border border-navy-700 bg-navy-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Modals */}
      <ScanDetailModal
        isOpen={detailOpen}
        scan={detailScan}
        loading={detailLoading}
        error={detailError}
        onClose={closeScanDetails}
      />

      <DeleteConfirmModal
        scan={scanToDelete}
        deleting={deleting}
        error={deleteError}
        onCancel={() => setScanToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default ScanHistory;
