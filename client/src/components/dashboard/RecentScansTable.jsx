import { Link } from 'react-router-dom';
import { Link2, MailWarning } from 'lucide-react';
import RiskBadge from '../common/RiskBadge';
import { EmptyState } from '../common/StateMessage';

const formatDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const RecentScansTable = ({ scans = [] }) => {
  if (scans.length === 0) {
    return (
      <EmptyState
        title="No recent scan activity"
        description="Submit a URL or message to inspect phishing indicators and populate your dashboard."
        action={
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
        }
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-navy-700/80 bg-navy-900/90">
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full table-fixed text-left text-sm">
          <thead className="border-b border-navy-700 bg-navy-800/70 text-xs uppercase tracking-wider text-slate-400">
            <tr>
              <th className="w-28 px-4 py-3.5 font-semibold">Type</th>
              <th className="px-4 py-3.5 font-semibold">Analyzed Input</th>
              <th className="w-28 px-4 py-3.5 font-semibold">Risk Score</th>
              <th className="w-36 px-4 py-3.5 font-semibold">Result</th>
              <th className="w-40 px-4 py-3.5 font-semibold">Date</th>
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
                  <p className="truncate font-mono text-xs text-slate-200" title={scan.input}>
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="divide-y divide-navy-800 md:hidden">
        {scans.map((scan) => (
          <div key={scan._id} className="space-y-2.5 p-4">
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
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentScansTable;
