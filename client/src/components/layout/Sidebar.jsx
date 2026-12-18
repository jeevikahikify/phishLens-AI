import { NavLink } from 'react-router-dom';
import {
  History,
  LayoutDashboard,
  Link2,
  MailWarning,
  ShieldCheck,
  X,
} from 'lucide-react';
import shieldLogo from '../../assets/shield-logo.svg';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/url-scanner', label: 'URL Scanner', Icon: Link2 },
  { to: '/message-scanner', label: 'Message Scanner', Icon: MailWarning },
  { to: '/history', label: 'Scan History', Icon: History },
];

const Sidebar = ({ isOpen, onClose, apiConnected }) => {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-navy-700/80 bg-navy-900 transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-navy-700/80 px-5 py-4">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 focus:outline-none"
          >
            <img src={shieldLogo} alt="PhishLens AI" className="h-9 w-9" />
            <div>
              <span className="block text-base font-bold tracking-tight text-white">
                PhishLens <span className="text-blue-400">AI</span>
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Threat Analyzer
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Primary navigation">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Security Tools
          </p>
          {NAV_ITEMS.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border border-blue-500/30 bg-blue-600/15 text-blue-300'
                    : 'border border-transparent text-slate-300 hover:bg-navy-800/80 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom Environment / Safety Pill */}
        <div className="border-t border-navy-700/80 p-4">
          <div className="rounded-lg border border-navy-700 bg-navy-950/70 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">API Engine</span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                  apiConnected === true
                    ? 'text-emerald-400'
                    : apiConnected === false
                      ? 'text-rose-400'
                      : 'text-slate-400'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    apiConnected === true
                      ? 'bg-emerald-400'
                      : apiConnected === false
                        ? 'bg-rose-400'
                        : 'bg-slate-400'
                  }`}
                />
                {apiConnected === true
                  ? 'Connected'
                  : apiConnected === false
                    ? 'Offline'
                    : 'Checking'}
              </span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-blue-400" aria-hidden="true" />
              Static analysis only — URLs are never visited.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
