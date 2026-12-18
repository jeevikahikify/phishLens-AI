import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import { checkHealth } from '../../services/scanService';
import shieldLogo from '../../assets/shield-logo.svg';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [apiConnected, setApiConnected] = useState(null);

  useEffect(() => {
    let active = true;
    checkHealth()
      .then((res) => {
        if (active) setApiConnected(Boolean(res?.status === 'ok'));
      })
      .catch(() => {
        if (active) setApiConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen bg-navy-950 text-slate-100">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        apiConnected={apiConnected}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-navy-700/80 bg-navy-900/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2.5">
            <img src={shieldLogo} alt="PhishLens AI" className="h-7 w-7" />
            <span className="text-sm font-bold text-white">
              PhishLens <span className="text-blue-400">AI</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg border border-navy-700 bg-navy-800 p-2 text-slate-200 hover:bg-navy-700"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        <footer className="border-t border-navy-800/80 px-4 py-4 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
          PhishLens AI provides static heuristic risk indicators and does not guarantee security verdicts.
        </footer>
      </div>
    </div>
  );
};

export default Layout;
