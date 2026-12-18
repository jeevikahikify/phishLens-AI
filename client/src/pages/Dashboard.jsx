import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Link2,
  MailWarning,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import useDashboardStats from '../hooks/useDashboardStats';
import StatCard from '../components/dashboard/StatCard';
import RecentScansTable from '../components/dashboard/RecentScansTable';
import { ErrorState, LoadingState } from '../components/common/StateMessage';

const Dashboard = () => {
  const { stats, recentScans, loading, error, refetch } = useDashboardStats();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Security Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Live heuristic phishing scan metrics and recent activity from MongoDB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={refetch}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-navy-700 bg-navy-900 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-navy-800 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh
          </button>
          <Link
            to="/url-scanner"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            New URL Scan
          </Link>
        </div>
      </div>

      {/* Loading / Error / Data */}
      {loading ? (
        <LoadingState message="Fetching live security metrics..." />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <>
          {/* 6 Required Metric Cards */}
          <section aria-label="Dashboard statistics">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                title="Total Scans"
                value={stats.totalScans}
                subtitle="All URL and message analyses stored"
                Icon={Activity}
                accent="blue"
              />
              <StatCard
                title="Low Risk"
                value={stats.lowRiskScans}
                subtitle="Score 0–29 (no major indicators)"
                Icon={ShieldCheck}
                accent="emerald"
              />
              <StatCard
                title="Suspicious"
                value={stats.suspiciousScans}
                subtitle="Score 30–69 (verify before trusting)"
                Icon={AlertTriangle}
                accent="amber"
              />
              <StatCard
                title="High Risk"
                value={stats.highRiskScans}
                subtitle="Score 70–100 (strong phishing signals)"
                Icon={ShieldAlert}
                accent="rose"
              />
              <StatCard
                title="URL Scans"
                value={stats.urlScans}
                subtitle="Static link structure evaluations"
                Icon={Link2}
                accent="cyan"
              />
              <StatCard
                title="Message Scans"
                value={stats.messageScans}
                subtitle="Email & text social-engineering checks"
                Icon={MailWarning}
                accent="indigo"
              />
            </div>
          </section>

          {/* Recent Scan Activity */}
          <section className="space-y-4" aria-label="Recent scan activity">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Recent Scan Activity
                </h2>
                <p className="text-xs text-slate-400">
                  Latest 5 scans recorded by the PhishLens AI engine
                </p>
              </div>
              <Link
                to="/history"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 transition-colors hover:text-blue-300"
              >
                View full history
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <RecentScansTable scans={recentScans} />
          </section>
        </>
      )}
    </div>
  );
};

export default Dashboard;
