import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge';

function KpiCard({ label, value, sub, accent, icon }) {
  const styles = {
    blue:   { wrap: 'border-blue-500/20',   icon: 'bg-blue-500/15 text-blue-400',   val: 'text-blue-50' },
    green:  { wrap: 'border-green-500/20',  icon: 'bg-green-500/15 text-green-400', val: 'text-green-50' },
    amber:  { wrap: 'border-amber-500/20',  icon: 'bg-amber-500/15 text-amber-400', val: 'text-amber-50' },
    purple: { wrap: 'border-purple-500/20', icon: 'bg-purple-500/15 text-purple-400',val: 'text-purple-50' },
  };
  const s = styles[accent] || styles.blue;
  return (
    <div className={`card p-6 border ${s.wrap} fade-in`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[14px] font-medium text-slate-400">{label}</p>
          <p className={`text-4xl font-bold mt-2 ${s.val}`}>{value}</p>
          {sub && <p className="text-[13px] text-slate-500 mt-1.5">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${s.icon}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function fmt(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function Dashboard() {
  const [trips, setTrips] = useState([]);
  const [aircraft, setAircraft] = useState([]);
  const [crew, setCrew] = useState([]);
  const navigate = useNavigate();
  const today = new Date();

  useEffect(() => {
    Promise.all([api.getTrips(), api.getAircraft(), api.getCrew()]).then(([t, a, c]) => {
      setTrips(t); setAircraft(a); setCrew(c);
    });
  }, []);

  const activeTrips   = trips.filter(t => ['confirmed','dispatched','in_flight'].includes(t.status));
  const pendingTrips  = trips.filter(t => ['requested','quoted'].includes(t.status));
  const availAircraft = aircraft.filter(a => a.status === 'available');
  const availCrew     = crew.filter(c => c.status === 'available');
  const todayTrips    = trips
    .filter(t => new Date(t.departure_time).toDateString() === today.toDateString() && t.status !== 'cancelled')
    .sort((a, b) => new Date(a.departure_time) - new Date(b.departure_time));

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dispatch Overview</h1>
          <p className="page-subtitle">
            {today.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' })}
          </p>
        </div>
        <button onClick={() => navigate('/trips')}
          className="btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          New Trip
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard label="Active Trips" value={activeTrips.length}
          sub={`${trips.filter(t=>t.status==='in_flight').length} currently airborne`} accent="green"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M22 16.5H2M18 8l4 4-4 4" strokeLinecap="round" strokeLinejoin="round"/></svg>} />
        <KpiCard label="Needs Action" value={pendingTrips.length}
          sub="Unconfirmed or unassigned" accent="amber"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 2.5" strokeLinecap="round"/></svg>} />
        <KpiCard label="Aircraft Ready" value={availAircraft.length}
          sub={`of ${aircraft.length} in fleet`} accent="blue"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M21 12l-9-9-2 5H4l-2 4h6l-1 3 4 1 3-3h4l3-1z" strokeLinecap="round" strokeLinejoin="round"/></svg>} />
        <KpiCard label="Crew Available" value={availCrew.length}
          sub={`of ${crew.length} on roster`} accent="purple"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="9" cy="7" r="3"/><path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2" strokeLinecap="round"/></svg>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Today's schedule */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">Today's Schedule</h2>
            <button onClick={() => navigate('/timeline')}
              className="text-[13px] text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 transition-colors">
              Timeline
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
          {todayTrips.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-600">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10 mb-3 opacity-40">
                <rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v2M16 4v2" strokeLinecap="round"/>
              </svg>
              <p className="text-[14px]">No trips scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todayTrips.map(trip => (
                <div key={trip.id}
                  className="flex items-center gap-4 p-3.5 rounded-xl bg-slate-700/30 hover:bg-slate-700/50 cursor-pointer transition-colors border border-transparent hover:border-white/[0.06]"
                  onClick={() => navigate('/trips')}>
                  <div className="text-right w-14 flex-shrink-0">
                    <p className="text-[14px] font-semibold text-white" style={{fontFamily:"'JetBrains Mono',monospace"}}>
                      {new Date(trip.departure_time).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] text-slate-100 font-medium truncate">{trip.client_name}</p>
                    <p className="text-[13px] text-slate-500 mt-0.5" style={{fontFamily:"'JetBrains Mono',monospace"}}>
                      {trip.departure_airport} → {trip.arrival_airport} · {trip.pax_count} pax
                    </p>
                  </div>
                  <StatusBadge status={trip.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Needs attention */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">Needs Attention</h2>
            <button onClick={() => navigate('/trips')}
              className="text-[13px] text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 transition-colors">
              All trips
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
          {pendingTrips.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-slate-600">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10 mb-3 opacity-40">
                <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" strokeLinecap="round"/>
              </svg>
              <p className="text-[14px]">All trips are handled</p>
            </div>
          ) : (
            <div className="space-y-2">
              {pendingTrips.slice(0, 5).map(trip => (
                <div key={trip.id}
                  className="flex items-center gap-4 p-3.5 rounded-xl bg-slate-700/30 hover:bg-slate-700/50 cursor-pointer transition-colors border border-transparent hover:border-white/[0.06]"
                  onClick={() => navigate('/trips')}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[12px] font-mono text-slate-500">{trip.request_number}</span>
                    </div>
                    <p className="text-[14px] text-slate-100 font-medium truncate">{trip.client_name}</p>
                    <p className="text-[13px] text-slate-500 mt-0.5">
                      <span style={{fontFamily:"'JetBrains Mono',monospace"}}>{trip.departure_airport} → {trip.arrival_airport}</span>
                      {' · '}{new Date(trip.departure_time).toLocaleDateString('en-US',{month:'short',day:'numeric'})}
                    </p>
                  </div>
                  <StatusBadge status={trip.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Fleet status */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">Fleet Status</h2>
            <button onClick={() => navigate('/fleet')}
              className="text-[13px] text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 transition-colors">
              Fleet
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
          <div className="space-y-2">
            {aircraft.map(ac => (
              <div key={ac.id} className="flex items-center gap-4 p-3.5 rounded-xl bg-slate-700/30 border border-transparent">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-bold text-white" style={{fontFamily:"'JetBrains Mono',monospace"}}>{ac.tail_number}</span>
                    <span className="text-[13px] text-slate-400 truncate">{ac.make_model}</span>
                  </div>
                  <p className="text-[13px] text-slate-500 mt-0.5">{ac.base_airport} · {ac.seats} seats · {ac.range_nm.toLocaleString()} nm</p>
                </div>
                <StatusBadge status={ac.status} type="aircraft" />
              </div>
            ))}
          </div>
        </div>

        {/* Crew status */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">Crew Status</h2>
            <button onClick={() => navigate('/crew')}
              className="text-[13px] text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 transition-colors">
              Crew
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
          <div className="space-y-2">
            {crew.map(c => {
              const pct = Math.min(100, (c.duty_hours / c.max_duty_hrs) * 100);
              const bar = pct > 90 ? 'bg-red-500' : pct > 65 ? 'bg-amber-500' : 'bg-green-500';
              return (
                <div key={c.id} className="p-3.5 rounded-xl bg-slate-700/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[14px] text-slate-100 font-medium">{c.name}</span>
                    <StatusBadge status={c.status} type="crew" />
                  </div>
                  {c.duty_hours > 0 && (
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-slate-600/60 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full transition-all ${bar}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[12px] text-slate-500 font-mono w-16 text-right">{c.duty_hours}h / {c.max_duty_hrs}h</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
