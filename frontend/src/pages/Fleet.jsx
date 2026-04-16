import { useState, useEffect } from 'react';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge';

const STATUS_OPTS = [
  { value: 'available',   label: 'Available',    color: 'bg-green-500/10 text-green-300 border-green-500/20 hover:bg-green-500/20' },
  { value: 'in_flight',   label: 'In Flight',    color: 'bg-blue-500/10 text-blue-300 border-blue-500/20 hover:bg-blue-500/20' },
  { value: 'maintenance', label: 'Maintenance',  color: 'bg-amber-500/10 text-amber-300 border-amber-500/20 hover:bg-amber-500/20' },
  { value: 'aog',         label: 'AOG',          color: 'bg-red-500/10 text-red-300 border-red-500/20 hover:bg-red-500/20' },
];

const BORDER = {
  available:   'border-green-500/20',
  in_flight:   'border-blue-500/20',
  maintenance: 'border-amber-500/20',
  aog:         'border-red-500/20',
};

export default function Fleet() {
  const [aircraft, setAircraft] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () => api.getAircraft().then(setAircraft);
  useEffect(() => { load(); }, []);

  async function setStatus(id, status) {
    await api.updateAircraft(id, { status });
    load();
    setEditing(null);
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="page-header">
        <div>
          <h1 className="page-title">Fleet</h1>
          <p className="page-subtitle">
            {aircraft.length} aircraft · {aircraft.filter(a => a.status === 'available').length} available
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {aircraft.map(ac => {
          const maintDate   = ac.next_maint_date ? new Date(ac.next_maint_date) : null;
          const daysToMaint = maintDate ? Math.ceil((maintDate - new Date()) / 86400000) : null;
          const maintWarn   = daysToMaint !== null && daysToMaint <= 30;
          const isEdit      = editing === ac.id;

          return (
            <div key={ac.id} className={`card border-t-2 ${BORDER[ac.status] || 'border-slate-700'} overflow-hidden fade-in`}>
              {/* Header */}
              <div className="px-6 pt-6 pb-4" style={{borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
                <div className="flex items-start justify-between mb-1">
                  <p className="text-[22px] font-bold text-white tracking-wider" style={{fontFamily:"'JetBrains Mono',monospace"}}>{ac.tail_number}</p>
                  <StatusBadge status={ac.status} type="aircraft" />
                </div>
                <p className="text-[14px] text-slate-400 font-medium">{ac.make_model}</p>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-3 gap-px bg-white/[0.04]">
                {[
                  ['Seats',     ac.seats],
                  ['Range NM',  ac.range_nm.toLocaleString()],
                  ['Base',      ac.base_airport],
                ].map(([label, val]) => (
                  <div key={label} className="bg-slate-800/80 px-4 py-3 text-center">
                    <p className="text-[18px] font-bold text-white" style={label==='Base'?{fontFamily:"'JetBrains Mono',monospace"}:{}}>{val}</p>
                    <p className="text-[11.5px] text-slate-500 font-medium uppercase tracking-wide mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Meta */}
              <div className="px-6 py-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-slate-700/80 text-slate-300 rounded-lg text-[12.5px] font-mono border border-white/[0.06]">{ac.type_code}</span>
                  {daysToMaint !== null && (
                    <span className={`px-2.5 py-1 rounded-lg text-[12.5px] font-medium border ${
                      maintWarn
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/25'
                        : 'bg-slate-700/60 text-slate-400 border-white/[0.05]'
                    }`}>
                      {maintWarn ? '⚠ ' : ''}Maint in {daysToMaint}d
                    </span>
                  )}
                </div>
                {ac.notes && <p className="text-[13px] text-slate-500 italic leading-relaxed">{ac.notes}</p>}

                {/* Status changer */}
                {isEdit ? (
                  <div className="space-y-2 pt-1">
                    <p className="text-[12px] text-slate-500 font-semibold uppercase tracking-wider">Change Status</p>
                    <div className="grid grid-cols-2 gap-2">
                      {STATUS_OPTS.map(s => (
                        <button key={s.value} onClick={() => setStatus(ac.id, s.value)}
                          className={`px-3 py-2 text-[13px] font-medium rounded-xl border transition-colors ${
                            ac.status === s.value
                              ? 'ring-2 ring-blue-500/50 ' + s.color
                              : s.color
                          }`}>
                          {s.label}
                        </button>
                      ))}
                    </div>
                    <button onClick={() => setEditing(null)}
                      className="text-[13px] text-slate-500 hover:text-slate-400 transition-colors">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setEditing(ac.id)}
                    className="w-full py-2.5 text-[13.5px] font-medium text-slate-400 hover:text-white bg-slate-700/40 hover:bg-slate-700 rounded-xl border border-white/[0.05] hover:border-white/[0.1] transition-colors">
                    Change Status
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
