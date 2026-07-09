import { Link, useLocation } from 'react-router-dom';
import useAppStore from '../store/useAppStore';

const NAV_LINKS = [
  { path: '/',       label: 'Navigator' },
  { path: '/admin',  label: 'Admin Panel' },
];

export default function Navbar() {
  const { darkMode, toggleDarkMode, wheelchairMode, toggleWheelchairMode } = useAppStore();
  const location = useLocation();

  return (
    <nav className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 py-3 glass-card rounded-none border-x-0 border-t-0 border-b">
      {/* ── Logo ─────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg">
          <span className="text-lg">🧭</span>
        </div>
        <div>
          <h1 className="font-display font-bold text-base leading-tight gradient-text">Campus Navigator</h1>
          <p className="text-[10px] opacity-50 leading-none">LPU Route Planner</p>
        </div>
      </div>

      {/* ── Nav links ─────────────────────────────────────── */}
      <div className="hidden md:flex items-center gap-1">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              location.pathname === link.path
                ? 'tab-active'
                : 'opacity-60 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>

      {/* ── Controls ─────────────────────────────────────── */}
      <div className="flex items-center gap-2">
        {/* Wheelchair toggle */}
        <button
          onClick={toggleWheelchairMode}
          title={wheelchairMode ? 'Wheelchair mode: ON' : 'Wheelchair mode: OFF'}
          className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all ${
            wheelchairMode ? 'bg-blue-500 shadow-lg' : 'bg-white/5 hover:bg-white/10'
          }`}
        >
          ♿
        </button>

        {/* Dark / light toggle */}
        <button
          onClick={toggleDarkMode}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 hover:bg-white/10 transition-all text-sm"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>
    </nav>
  );
}
