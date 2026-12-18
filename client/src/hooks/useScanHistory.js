import { useCallback, useEffect, useState } from 'react';
import { deleteScan, getScanById, getScans } from '../services/scanService';

const DEFAULT_PAGINATION = {
  total: 0,
  page: 1,
  limit: 8,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

/**
 * Custom hook managing paginated, searchable, filterable scan history,
 * single-scan detail retrieval, and record deletion.
 */
const useScanHistory = () => {
  const [scans, setScans] = useState([]);
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    classification: '',
    page: 1,
    limit: 8,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Detail modal state
  const [detailScan, setDetailScan] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [detailOpen, setDetailOpen] = useState(false);

  // Delete state
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const fetchScans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getScans(filters);
      setScans(data.scans || []);
      setPagination(data.pagination || DEFAULT_PAGINATION);
    } catch (err) {
      setError(err.message || 'Failed to load scan history.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchScans();
  }, [fetchScans]);

  const updateFilter = useCallback((patch) => {
    setFilters((prev) => ({
      ...prev,
      ...patch,
      page: patch.page !== undefined ? patch.page : 1,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      type: '',
      classification: '',
      page: 1,
      limit: 8,
    });
  }, []);

  const openScanDetails = useCallback(async (id) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailError('');
    setDetailScan(null);

    try {
      const scan = await getScanById(id);
      setDetailScan(scan);
    } catch (err) {
      setDetailError(err.message || 'Failed to load scan details.');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const closeScanDetails = useCallback(() => {
    setDetailOpen(false);
    setDetailScan(null);
    setDetailError('');
  }, []);

  const removeScan = useCallback(
    async (id) => {
      setDeleting(true);
      setDeleteError('');
      try {
        await deleteScan(id);

        // If the deleted item was the only row on a page > 1, step back one page
        if (scans.length === 1 && filters.page > 1) {
          setFilters((prev) => ({ ...prev, page: prev.page - 1 }));
        } else {
          await fetchScans();
        }
        return true;
      } catch (err) {
        setDeleteError(err.message || 'Failed to delete scan record.');
        return false;
      } finally {
        setDeleting(false);
      }
    },
    [fetchScans, filters.page, scans.length]
  );

  return {
    scans,
    pagination,
    filters,
    loading,
    error,
    refetch: fetchScans,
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
  };
};

export default useScanHistory;
