import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge';
import DispatchModal from '../components/DispatchModal';
import NewTripModal from '../components/NewTripModal';

const FILTERS = [
  { label: 'All',         value: '' },
  { label: 'Requested',   value: 'requested' },
  { label: 'Quoted',      value: 'quoted' },
  { label: 'Confirmed',   value: 'confirmed' },
  { label: 'Dispatched',  value: 'dispatched' },
  { label: 'In Flight',   value: 'in_flight' },
  { label: 'Completed',   value: 'completed' },
];

const NEXT_STATUS = {
  requested:  { label: 'Mark Quoted',    next: 'quoted',    color: 'bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 border-blue-500/30' },
  quoted:     { label: 'Confirm Trip',   next: 'confirmed', color: 'bg-amber-600/20 text-amber-300 hover:bg-amber-600/30 border-amber-500/30' },
  dispatched: { label: 'Mark In-Flight', next: 'in_flight', color: 'bg-green-600/20 text-green-300 hover:bg-green-600/30 border-green-500/30' },
  in_flight:  { label: 'Mark Completed', next: 'completed', color: 'bg-teal-600/20 text-teal-300 hover:bg-teal-600/30 border-teal-500/30' },
};

function fmt(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
}

function RouteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 text-slate-600 flex-shrink-0">
      <path d="M5 12h14M15 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export default function Trips() {
  const [trips, setTrips] = useState([]);
  const [filter, setFilter] = useState('');
  const [dispatchTrip, setDispatchTrip] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const load = useCallback(() => api.getTrips(filter).then(setTrips), [filter]);
  useEffect(() => { load(); }, [load]);

  async function advance(trip, next) {
    await api.updateTrip(trip.id, { status: next });
    load();
  }

  async function cancelTrip(trip) {
    if (confirm(`Cancel ${trip.request_number}?`)) {
      await api.updateTrip(trip.id, { status: 'cancelled' });
      load();
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="page-header">
        <div>
          <h1 className="page-title">Trip Requests</h1>
          <p className="page-subtitle">{trips.length} trip{trips.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowNew(true)} className="btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
            <path d="M12 5v14M5 12h14" strokeLinecap="round"/>
          </svg>
          New Request
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 bg-slate-800/60 border border-white/[0.06] rounded-xl p-1.5 w-fit overflow-x-auto">
        {FILTERS.map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-lg text-[13.5px] font-medium whitespace-nowrap transition-all duration-150 ${
              filter === f.value
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
                : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Trip list */}
      <div className="space-y-2.5">
        {trips.length === 0 && (
          <div className="card flex flex-col items-center justify-center py-20 text-slate-600">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-12 h-12 mb-4 opacity-30">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
            <p className="text-[15px]">No trips found</p>
          </div>
        )}

        {trips.map(trip => {
          const isExpanded = expanded === trip.id;
          const adv = NEXT_STATUS[trip.status];
          return (
            <div key={trip.id} className={`card overflow-hidden transition-all fade-in ${isExpanded ? 'border-white/[0.1]' : ''}`}>
              {/* Row */}
              <div
                className="flex items-center gap-5 px-6 py-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                onClick={() => setExpanded(isExpanded ? null : trip.id)}>

                {/* Route pill */}
                <div className="flex-shrink-0 bg-slate-700/60 rounded-xl px-4 py-2.5 text-center min-w-[130px] border border-white/[0.06]">
                  <p className="text-[15px] font-bold text-white tracking-wider" style={{fontFamily:"'JetBrains Mono',monospace"}}>
                    {trip.departure_airport}
                    <span className="text-slate-500 mx-1.5">→</span>
                    {trip.arrival_airport}
                  </p>
                  <p className="text-[12px] text-slate-500 mt-0.5">
                    {new Date(trip.departure_time).toLocaleDateString('en-US',{month:'short',day:'numeric'})}
                    {' '}
                    {new Date(trip.departure_time).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})}
                  </p>
                </div>

                {/* Client info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-[15px] font-semibold text-slate-100 truncate">{trip.client_name}</p>
                  </div>
                  <p className="text-[13px] text-slate-500">
                    {trip.request_number}
                    {' · '}{trip.pax_count} pax
                    {trip.cargo_lbs > 0 && ` · ${trip.cargo_lbs} lbs cargo`}
                    {trip.trip_type !== 'one_way' && ` · ${trip.trip_type.replace('_', ' ')}`}
                  </p>
                </div>

                {/* Assignment */}
                <div className="hidden md:block text-right flex-shrink-0 min-w-[110px]">
                  {trip.tail_number ? (
                    <>
                      <p className="text-[13.5px] font-semibold text-slate-300" style={{fontFamily:"'JetBrains Mono',monospace"}}>{trip.tail_number}</p>
                      <p className="text-[12px] text-slate-500 truncate max-w-[110px]">{trip.captain_name}</p>
                    </>
                  ) : (
                    <p className="text-[13px] text-slate-600 italic">Unassigned</p>
                  )}
                </div>

                <StatusBadge status={trip.status} />

                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  className={`w-4 h-4 text-slate-600 flex-shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                  <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>

              {/* Expanded */}
              {isExpanded && (
                <div className="border-t border-white/[0.06] px-6 py-5 bg-slate-700/20 fade-in">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
                    {[
                      ['Phone', trip.client_phone],
                      ['Email', trip.client_email],
                      ['Return', fmt(trip.return_time)],
                      ['Cargo', `${trip.cargo_lbs} lbs`],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <p className="text-[12px] text-slate-500 font-medium uppercase tracking-wide mb-1">{k}</p>
                        <p className="text-[14px] text-slate-300 truncate">{v || '—'}</p>
                      </div>
                    ))}
                    {trip.special_requests && (
                      <div className="col-span-2 sm:col-span-4">
                        <p className="text-[12px] text-slate-500 font-medium uppercase tracking-wide mb-1">Special Requests</p>
                        <p className="text-[14px] text-slate-300">{trip.special_requests}</p>
                      </div>
                    )}
                    {trip.notes && (
                      <div className="col-span-2 sm:col-span-4">
                        <p className="text-[12px] text-slate-500 font-medium uppercase tracking-wide mb-1">Notes</p>
                        <p className="text-[14px] text-slate-300">{trip.notes}</p>
                      </div>
                    )}
                    {trip.tail_number && (
                      <div className="col-span-2 sm:col-span-4 pt-3 border-t border-white/[0.05]">
                        <p className="text-[12px] text-slate-500 font-medium uppercase tracking-wide mb-1">Assignment</p>
                        <p className="text-[14px] text-slate-300">
                          <span style={{fontFamily:"'JetBrains Mono',monospace"}} className="text-slate-200">{trip.tail_number}</span>
                          {trip.make_model && ` (${trip.make_model})`}
                          {' · '}{trip.captain_name || '—'}
                          {trip.fo_name && ` + ${trip.fo_name}`}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2.5">
                    {trip.status === 'confirmed' && (
                      <button onClick={() => setDispatchTrip(trip)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-[13.5px] font-semibold rounded-xl transition-colors shadow-lg shadow-blue-900/30">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                          <path d="M22 16.5H2M18 8l4 4-4 4" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Dispatch Flight
                      </button>
                    )}
                    {adv && trip.status !== 'confirmed' && (
                      <button onClick={() => advance(trip, adv.next)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13.5px] font-semibold rounded-xl border transition-colors ${adv.color}`}>
                        {adv.label}
                      </button>
                    )}
                    {!['completed','cancelled','in_flight'].includes(trip.status) && (
                      <button onClick={() => cancelTrip(trip)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-700/60 hover:bg-red-900/40 text-slate-400 hover:text-red-300 text-[13.5px] font-medium rounded-xl border border-white/[0.06] hover:border-red-500/30 transition-colors">
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {dispatchTrip && <DispatchModal trip={dispatchTrip} onClose={() => setDispatchTrip(null)} onDispatched={load} />}
      {showNew && <NewTripModal onClose={() => setShowNew(false)} onCreated={load} />}
    </div>
  );
}
