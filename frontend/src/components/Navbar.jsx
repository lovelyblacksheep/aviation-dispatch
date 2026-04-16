import { NavLink } from 'react-router-dom';

const links = [
  {
    to: '/dashboard', label: 'Dashboard',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
        <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    to: '/trips', label: 'Trip Requests',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
        <path d="M22 16.5H2M18 8l4 4-4 4M12 8l-2 8M7.5 8L3 12l4.5 4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    to: '/fleet', label: 'Fleet',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
        <path d="M21 12l-9-9-2 5H4l-2 4h6l-1 3 4 1 3-3h4l3-1z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    to: '/crew', label: 'Crew',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
        <circle cx="9" cy="7" r="3" /><path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2" strokeLinecap="round" />
        <circle cx="17" cy="7" r="2.5" /><path d="M21 21v-1.5a3.5 3.5 0 00-2.5-3.35" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    to: '/timeline', label: 'Timeline',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18M8 4v2M16 4v2M7 14h4M7 17h6" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function Navbar() {
  return (
    <nav className="w-[240px] flex-shrink-0 flex flex-col"
      style={{ background: 'linear-gradient(180deg, #080e1d 0%, #0d1628 100%)', borderRight: '1px solid rgba(255,255,255,0.06)' }}>

      {/* Logo */}
      <div className="px-6 py-6" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/50 flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
              <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0011 2a1.5 1.5 0 00-1.5 1.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
            </svg>
          </div>
          <div>
            <p className="text-[15px] font-bold text-white tracking-wide">Aivation</p>
            <p className="text-[11px] text-slate-500 font-medium tracking-widest uppercase">Dispatch</p>
          </div>
        </div>
      </div>

      {/* Section label */}
      <div className="px-6 pt-6 pb-2">
        <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-widest">Navigation</p>
      </div>

      {/* Nav links */}
      <div className="flex-1 px-3 space-y-0.5">
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-[11px] rounded-xl text-[14.5px] font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] border border-transparent'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={isActive ? 'text-blue-400' : 'text-slate-500'}>{icon}</span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>

      {/* Footer */}
      <div className="px-6 py-5 mt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-green-400 glow-green" />
          <p className="text-[13px] text-slate-400 font-medium">Systems Online</p>
        </div>
        <p className="text-[12px] text-slate-600">FAA Part 135 · v1.0</p>
      </div>
    </nav>
  );
}
