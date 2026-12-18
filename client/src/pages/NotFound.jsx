import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 px-8 py-12 shadow-lg">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-blue-400">
          Error 404
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">Page Not Found</h1>
        <p className="mt-2 max-w-sm text-sm text-slate-400">
          The route you requested does not exist in PhishLens AI.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
