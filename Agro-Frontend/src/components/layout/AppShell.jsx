import { Link, NavLink } from 'react-router-dom';

const navClass = ({ isActive }) =>
  [
    'rounded-lg px-3 py-2 text-sm font-medium transition',
    isActive
      ? 'bg-agro-700 text-white'
      : 'text-slate-300 hover:bg-agro-900 hover:text-white',
  ].join(' ');

export function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-agro-950 via-agro-950 to-agro-900">
      <header className="border-b border-agro-800/80 bg-agro-950/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-agro-600 text-lg font-bold text-white shadow-lg shadow-agro-900/40">
              SA
            </span>
            <div>
              <p className="text-base font-semibold text-white">
                Smart Agro Platform
              </p>
              <p className="text-xs text-slate-400">
                Weather-aware crop recommendations
              </p>
            </div>
          </Link>
          <nav className="flex flex-wrap gap-2">
            <NavLink to="/" className={navClass} end>
              Recommendations
            </NavLink>
            <NavLink to="/dashboard" className={navClass}>
              Analytics
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">{children}</main>
      <footer className="border-t border-agro-800/60 py-8 text-center text-xs text-slate-500">
        Built for production-style demos — configure API keys and services via
        environment variables.
      </footer>
    </div>
  );
}
