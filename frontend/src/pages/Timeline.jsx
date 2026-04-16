import { useState, useEffect } from 'react';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge';

const STATUS_COLORS = {
  requested:  'bg-slate-600/80 border-slate-500/50 text-slate-300',
  quoted:     'bg-blue-800/80 border-blue-600/50 text-blue-200',
  confirmed:  'bg-amber-800/80 border-amber-600/50 text-amber-200',
  dispatched: 'bg-purple-800/80 border-purple-600/50 text-purple-200',
  in_flight:  'bg-green-800/80 border-green-600/50 text-green-200',
  completed:  'bg-teal-900/80 border-teal-700/50 text-teal-300',
  cancelled:  'bg-red-950/60 border-red-900/30 text-red-400 opacity-40',
};

export default function Timeline() {
  const [trips, setTrips]       = useState([]);
  const [aircraft, setAircraft] = useState([]);
  const [tooltip, setTooltip]   = useState(null);
  const [windowHours, setWindowHours] = useState(24);

  useEffect(() => {
    Promise.all([api.getTrips(), api.getAircraft()]).then(([t, a]) => {
      setTrips(t); setAircraft(a);
    });
  }, []);

  const now         = new Date();
  const windowStart = new Date(now); windowStart.setHours(0, 0, 0, 0);
  const windowEnd   = new Date(windowStart.getTime() + windowHours * 3600000);
  const nowPct      = Math.max(0, Math.min(100, ((now - windowStart) / (windowEnd - windowStart)) * 100));

  const hourStep = windowHours <= 12 ? 1 : windowHours <= 24 ? 2 : 4;
  const hourMarkers = [];
  for (let i = 0; i <= windowHours; i += hourStep) {
    const ts    = new Date(windowStart.getTime() + i * 3600000);
    const label = ts.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    hourMarkers.push({ pct: (i / windowHours) * 100, label });
  }

  // Group trips into aircraft rows
  const assignedByAc = {};
  aircraft.forEach(ac => { assignedByAc[ac.id] = []; });
  const unassigned = [];

  trips.forEach(trip => {
    if (trip.status === 'cancelled') return;
    const depH = (new Date(trip.departure_time) - windowStart) / 3600000;
    const retH = trip.return_time
      ? (new Date(trip.return_time) - windowStart) / 3600000
      : depH + 2.5;
    if (retH < 0 || depH > windowHours) return;

    const clampedS = Math.max(0, depH);
    const clampedE = Math.min(windowHours, retH);
    const block = {
      ...trip,
      leftPct:  (clampedS / windowHours) * 100,
      widthPct: ((clampedE - clampedS) / windowHours) * 100,
    };
    const acRow = aircraft.find(a => a.tail_number === trip.tail_number);
    if (acRow) assignedByAc[acRow.id].push(block);
    else unassigned.push(block);
  });

  const rows = [
    ...aircraft.map(ac => ({ label: ac.tail_number, sub: ac.make_model, blocks: assignedByAc[ac.id] || [], acStatus: ac.status })),
    ...(unassigned.length ? [{ label: 'Unassigned', sub: 'No aircraft assigned', blocks: unassigned, acStatus: null }] : []),
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="page-header mb-6">
        <div>
          <h1 className="page-title">Flight Timeline</h1>
          <p className="page-subtitle">
            {windowStart.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-800/60 border border-white/[0.06] rounded-xl p-1.5">
          {[12, 24, 48].map(h => (
            <button key={h} onClick={() => setWindowHours(h)}
              className={`px-4 py-2 text-[13.5px] font-medium rounded-lg transition-all ${
                windowHours === h
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
              }`}>{h}h
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-5">
        {Object.keys(STATUS_COLORS).filter(s => s !== 'cancelled').map(status => (
          <StatusBadge key={status} status={status} />
        ))}
      </div>

      {/* Gantt */}
      <div className="card overflow-hidden">
        {/* Time header */}
        <div className="flex" style={{borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
          <div className="w-52 flex-shrink-0 px-5 py-3" style={{borderRight:'1px solid rgba(255,255,255,0.06)'}}>
            <p className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">Aircraft</p>
          </div>
          <div className="flex-1 relative h-10">
            {hourMarkers.map(({ pct, label }) => (
              <div key={pct} className="absolute top-0 bottom-0 flex flex-col" style={{ left: `${pct}%` }}>
                <div className="flex-1" />
                <span className="text-[11.5px] text-slate-600 font-mono pl-1.5 pb-1 select-none">{label}</span>
                <div className="w-px h-3 bg-slate-700/60" />
              </div>
            ))}
          </div>
        </div>

        {/* Rows */}
        {rows.map((row, i) => (
          <div key={i} className="flex" style={{borderBottom:'1px solid rgba(255,255,255,0.04)'}}
            onMouseLeave={() => setTooltip(null)}>
            {/* Label */}
            <div className="w-52 flex-shrink-0 px-5 py-3 flex flex-col justify-center"
              style={{borderRight:'1px solid rgba(255,255,255,0.06)'}}>
              <div className="flex items-center gap-2">
                <p className="text-[14px] font-bold text-white" style={{fontFamily:"'JetBrains Mono',monospace"}}>{row.label}</p>
                {row.acStatus && <StatusBadge status={row.acStatus} type="aircraft" />}
              </div>
              <p className="text-[12px] text-slate-600 truncate mt-0.5">{row.sub}</p>
            </div>

            {/* Bar area */}
            <div className="flex-1 relative h-16 py-2.5">
              {/* Grid lines */}
              {hourMarkers.map(({ pct }) => (
                <div key={pct} className="absolute top-0 bottom-0 w-px bg-slate-700/25" style={{ left: `${pct}%` }} />
              ))}

              {/* Now line */}
              {nowPct > 0 && nowPct < 100 && (
                <div className="absolute top-0 bottom-0 w-[2px] bg-red-500/70 z-20" style={{ left: `${nowPct}%` }}>
                  <div className="w-2.5 h-2.5 bg-red-500 rounded-full -ml-[4px] -mt-1 shadow-lg shadow-red-900/60" />
                </div>
              )}

              {/* Trip blocks */}
              {row.blocks.map(block => (
                <div
                  key={block.id}
                  className={`absolute top-2 bottom-2 rounded-lg border text-[12.5px] flex items-center overflow-hidden cursor-pointer transition-all hover:brightness-125 hover:z-10 ${STATUS_COLORS[block.status] || ''}`}
                  style={{ left: `${block.leftPct}%`, width: `${Math.max(block.widthPct, 0.5)}%`, minWidth: '4px' }}
                  onMouseEnter={e => setTooltip({ trip: block, x: e.clientX, y: e.clientY })}
                  onMouseMove={e => setTooltip(t => t ? { ...t, x: e.clientX, y: e.clientY } : null)}
                >
                  {block.widthPct > 5 && (
                    <span className="px-2.5 truncate font-semibold">
                      {block.departure_airport}→{block.arrival_airport}
                      {block.widthPct > 12 && ` · ${block.client_name}`}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div className="fixed z-50 pointer-events-none card p-4 shadow-2xl text-[13.5px] max-w-[260px] fade-in"
          style={{ left: tooltip.x + 14, top: tooltip.y - 14 }}>
          <p className="text-white font-bold text-[15px]">{tooltip.trip.request_number}</p>
          <p className="text-slate-300 mt-0.5">{tooltip.trip.client_name}</p>
          <p className="mt-2 mb-1" style={{fontFamily:"'JetBrains Mono',monospace"}}>
            <span className="text-slate-200 font-semibold">{tooltip.trip.departure_airport}</span>
            <span className="text-slate-600 mx-1.5">→</span>
            <span className="text-slate-200 font-semibold">{tooltip.trip.arrival_airport}</span>
          </p>
          <p className="text-slate-500 text-[12.5px]">
            {new Date(tooltip.trip.departure_time).toLocaleString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}
          </p>
          <p className="text-slate-500 text-[12.5px]">{tooltip.trip.pax_count} pax</p>
          <div className="mt-2.5"><StatusBadge status={tooltip.trip.status} /></div>
        </div>
      )}
    </div>
  );
}
