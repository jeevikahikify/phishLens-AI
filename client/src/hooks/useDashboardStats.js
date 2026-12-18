import { useCallback, useEffect, useState } from 'react';
import { getDashboardStats } from '../services/scanService';

const DEFAULT_STATS = {
  totalScans: 0,
  lowRiskScans: 0,
  suspiciousScans: 0,
  highRiskScans: 0,
  urlScans: 0,
  messageScans: 0,
};

/**
 * Custom hook that fetches live dashboard statistics and recent scans from the API.
 */
const useDashboardStats = () => {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [recentScans, setRecentScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDashboardStats();
      setStats(data.stats || DEFAULT_STATS);
      setRecentScans(data.recentScans || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    recentScans,
    loading,
    error,
    refetch: fetchStats,
  };
};

export default useDashboardStats;
