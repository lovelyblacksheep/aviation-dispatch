import { useState, useEffect } from 'react';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge';

const STATUS_OPTS = [
  { value: 'available',     label: 'Available',      color: 'bg-green-500/10 text-green-300 border-green-500/20 hover:bg-green-500/20' },
  { value: 'on_duty',       label: 'On Duty',         color: 'bg-blue-500/10 text-blue-300 border-blue-500/20 hover:bg-blue-500/20' },
  { value: 'rest_required', label: 'Rest Required',   color: 'bg-orange-500/10 text-orange-300 border-orange-500/20 hover:bg-orange-500/20' },
  { value: 'sick',          label: 'Sick',            color: 'bg-red-500/10 text-red-300 border-red-500/20 hover:bg-red-500/20' },
  { value: 'vacation',      label: 'Vacation',        color: 'bg-slate-700/60 text-slate-300 border-slate-600/40 hover:bg-slate-700' },
];

function CrewTable({ members, title, icon, onEdit, editing, onSetStatus }) {
  return (
    <div className="card overflow-hidden mb-6 fade-in">
      <div className="flex items-center gap-3 px-6 py-4" style={{borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
        <div className="w-9 h-9 rounded-xl bg-slate-700/60 flex items-center justify-center text-slate-400">{icon}</div>
        <div>
          <h2 className="section-title">{title}</h2>
          <p className="text-[13px] text-slate-500">{members.length} members</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
              {['Name & Cert', 'Certificate', 'Type Ratings', 'Duty Time', 'Status', 'Contact', ''].map(h => (
                <th key={h} className="text-left px-5 py-3 text-[12px] font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {members.map(c => {
              const ratings   = Array.isArray(c.type_ratings) ? c.type_ratings : JSON.parse(c.type_ratings || '[]');
              const pct       = Math.min(100, (c.duty_hours / c.max_duty_hrs) * 100);
              const barColor  = pct > 90 ? 'bg-red-500' : pct > 65 ? 'bg-amber-500' : 'bg-green-500';
              const isEditing = editing === c.id;

              return (
                <tr key={c.id} style={{borderBottom:'1px solid rgba(255,255,255,0.04)'}}
                  className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4">
                    <p className="text-[14.5px] font-semibold text-slate-100">{c.name}</p>
                    <p className="text-[12px] text-slate-500 mt-0.5" style={{fontFamily:"'JetBrains Mono',monospace"}}>{c.cert_number}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 bg-slate-700/80 text-slate-300 rounded-lg text-[12.5px] font-mono border border-white/[0.06]">{c.certificate}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {ratings.map(r => (
                        <span key={r} className="px-2 py-0.5 bg-slate-700/60 text-slate-400 rounded-md text-[12px] font-mono border border-white/[0.05]">{r}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4 min-w-[160px]">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-slate-700/60 rounded-full h-2 min-w-[60px]">
                        <div className={`h-2 rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[12.5px] text-slate-500 font-mono whitespace-nowrap">{c.duty_hours}h/{c.max_duty_hrs}h</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {isEditing ? (
                      <div className="space-y-1 min-w-[150px]">
                        {STATUS_OPTS.map(s => (
                          <button key={s.value} onClick={() => onSetStatus(c.id, s.value)}
                            className={`block w-full text-left px-2.5 py-1.5 text-[13px] font-medium rounded-lg border transition-colors ${
                              c.status === s.value ? 'ring-1 ring-blue-500/50 ' : ''
                            }${s.color}`}>
                            {s.label}
                          </button>
                        ))}
                        <button onClick={() => onEdit(null)} className="text-[12px] text-slate-600 hover:text-slate-400 transition-colors pt-0.5">
                          cancel
                        </button>
                      </div>
                    ) : (
                      <StatusBadge status={c.status} type="crew" />
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-[13px] text-slate-400">{c.phone || '—'}</p>
                    <p className="text-[12px] text-slate-500 truncate max-w-[180px]">{c.email || '—'}</p>
                  </td>
                  <td className="px-5 py-4">
                    {!isEditing && (
                      <button onClick={() => onEdit(c.id)}
                        className="text-[13px] text-slate-500 hover:text-blue-400 font-medium transition-colors">
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Crew() {
  const [crew, setCrew]     = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () => api.getCrew().then(setCrew);
  useEffect(() => { load(); }, []);

  async function handleSetStatus(id, status) {
    await api.updateCrew(id, { status });
    load();
    setEditing(null);
  }

  const captains = crew.filter(c => c.role === 'captain' || c.role === 'both');
  const fos       = crew.filter(c => c.role === 'first_officer');

  const captIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <circle cx="12" cy="8" r="3.5"/><path d="M4 21v-1a7 7 0 0114 0v1" strokeLinecap="round"/>
      <path d="M9 13l-1 4h8l-1-4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
  const foIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
      <circle cx="9" cy="7" r="3"/><path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2" strokeLinecap="round"/>
    </svg>
  );

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="page-header">
        <div>
          <h1 className="page-title">Crew Roster</h1>
          <p className="page-subtitle">
            {crew.filter(c => c.status === 'available').length} available ·{' '}
            {crew.filter(c => c.status === 'rest_required').length} rest required ·{' '}
            {crew.filter(c => c.status === 'on_duty').length} on duty
          </p>
        </div>
      </div>

      {/* Duty time legend */}
      <div className="flex flex-wrap gap-5 mb-6 p-4 card">
        <p className="text-[13px] font-semibold text-slate-400 flex items-center gap-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
            <circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 2.5" strokeLinecap="round"/>
          </svg>
          Duty Time (FAR 135.265)
        </p>
        {[
          { color: 'bg-green-500', label: '0 – 65%' },
          { color: 'bg-amber-500', label: '65 – 90%' },
          { color: 'bg-red-500',   label: '90%+ approaching limit' },
        ].map(({ color, label }) => (
          <span key={label} className="flex items-center gap-2 text-[13px] text-slate-400">
            <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
            {label}
          </span>
        ))}
      </div>

      <CrewTable members={captains} title="Captains (ATP)" icon={captIcon} editing={editing} onEdit={setEditing} onSetStatus={handleSetStatus} />
      <CrewTable members={fos}      title="First Officers"  icon={foIcon}  editing={editing} onEdit={setEditing} onSetStatus={handleSetStatus} />
    </div>
  );
}
