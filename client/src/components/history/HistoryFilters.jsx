import { RotateCcw, Search, X } from 'lucide-react';

const HistoryFilters = ({
  searchValue,
  onSearchChange,
  typeValue,
  onTypeChange,
  classificationValue,
  onClassificationChange,
  onReset,
  hasActiveFilters,
}) => {
  return (
    <div className="rounded-xl border border-navy-700/80 bg-navy-900/90 p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* Search Input */}
        <div className="relative md:col-span-5">
          <label htmlFor="history-search" className="sr-only">
            Search scan history
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="history-search"
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by URL, message text, or summary..."
            className="w-full rounded-lg border border-navy-700 bg-navy-950 py-2 pl-9 pr-9 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Type Filter */}
        <div className="md:col-span-3">
          <label htmlFor="filter-type" className="sr-only">
            Filter by scan type
          </label>
          <select
            id="filter-type"
            value={typeValue}
            onChange={(e) => onTypeChange(e.target.value)}
            className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Scan Types</option>
            <option value="url">URL Scans</option>
            <option value="message">Message Scans</option>
          </select>
        </div>

        {/* Classification Filter */}
        <div className="md:col-span-3">
          <label htmlFor="filter-classification" className="sr-only">
            Filter by classification
          </label>
          <select
            id="filter-classification"
            value={classificationValue}
            onChange={(e) => onClassificationChange(e.target.value)}
            className="w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Risk Levels</option>
            <option value="Low Risk">Low Risk</option>
            <option value="Suspicious">Suspicious</option>
            <option value="High Risk">High Risk</option>
          </select>
        </div>

        {/* Reset Button */}
        <div className="md:col-span-1">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasActiveFilters}
            title="Reset all filters"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-navy-700 bg-navy-800 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="md:hidden">Reset Filters</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryFilters;
