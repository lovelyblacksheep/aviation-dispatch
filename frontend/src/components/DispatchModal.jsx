import { useState, useEffect } from 'react';
import { api } from '../api';

export default function DispatchModal({ trip, onClose, onDispatched }) {
  const [availability, setAvailability] = useState({ aircraft: [], crew: [] });
  const [form, setForm] = useState({
    aircraft_id: '', captain_id: '', fo_id: '',
    fuel_plan: '', alternate_airport: '',
    weather_checked: false, notam_checked: false,
    released_by: 'Dispatcher',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [step, setStep]       = useState(1);

  useEffect(() => {
    if (trip) {
      api.getAvailability(trip.departure_time, trip.return_time, trip.pax_count)
        .then(setAvailability)
        .catch(() => setError('Failed to load availability'));
    }
  }, [trip]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleAssign(e) {
    e.preventDefault();
    setError('');
    if (!form.aircraft_id || !form.captain_id) return setError('Aircraft and captain are required');
    setLoading(true);
    try {
      const assignment = await api.createDispatch({
        trip_id: trip.id,
        aircraft_id: Number(form.aircraft_id),
        captain_id:  Number(form.captain_id),
        fo_id:       form.fo_id ? Number(form.fo_id) : undefined,
        fuel_plan:   form.fuel_plan,
        alternate_airport: form.alternate_airport,
      });
      if (form.weather_checked || form.notam_checked) {
        await api.updateDispatch(assignment.id, {
          weather_checked: form.weather_checked ? 1 : 0,
          notam_checked:   form.notam_checked   ? 1 : 0,
        });
      }
      setStep(2);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function handleRelease() {
    setLoading(true);
    setError('');
    try {
      const assignment = await api.getDispatch(trip.id);
      await api.updateDispatch(assignment.id, {
        weather_checked: form.weather_checked ? 1 : 0,
        notam_checked:   form.notam_checked   ? 1 : 0,
      });
      if (!form.weather_checked || !form.notam_checked) {
        setError('Complete both checklist items before releasing');
        setLoading(false);
        return;
      }
      await api.releaseDispatch(assignment.id, form.released_by);
      onDispatched();
      onClose();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  const selectedAc = availability.aircraft.find(a => a.id === Number(form.aircraft_id));
  const matchRatings = (c) => {
    if (!selectedAc) return true;
    const r = Array.isArray(c.type_ratings) ? c.type_ratings : JSON.parse(c.type_ratings || '[]');
    return r.includes(selectedAc.type_code);
  };
  const captains = availability.crew.filter(c => (c.role === 'captain' || c.role === 'both') && matchRatings(c));
  const fos       = availability.crew.filter(c => (c.role === 'first_officer' || c.role === 'both') && matchRatings(c) && c.id !== Number(form.captain_id));

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#141e30] border border-white/[0.1] rounded-2xl w-full max-w-2xl shadow-2xl fade-in"
        style={{boxShadow:'0 25px 60px rgba(0,0,0,0.6)'}}>

        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5" style={{borderBottom:'1px solid rgba(255,255,255,0.07)'}}>
          <div>
            <h2 className="text-[18px] font-bold text-white">
              {step === 1 ? 'Assign & Dispatch' : 'Flight Release'}
            </h2>
            <p className="text-[13.5px] text-slate-400 mt-0.5">
              <span style={{fontFamily:"'JetBrains Mono',monospace"}} className="text-slate-300">{trip?.request_number}</span>
              {' · '}{trip?.departure_airport} → {trip?.arrival_airport}
            </p>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-700/60 hover:bg-slate-600 text-slate-400 hover:text-white transition-colors text-xl leading-none">
            ×
          </button>
        </div>

        {/* Steps indicator */}
        <div className="flex px-7 pt-4 gap-3">
          {['Assign Crew & Aircraft', 'Issue Flight Release'].map((label, i) => (
            <div key={i} className={`flex items-center gap-2 text-[13px] font-medium ${step === i+1 ? 'text-blue-400' : step > i+1 ? 'text-green-400' : 'text-slate-600'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 ${
                step === i+1 ? 'bg-blue-600' : step > i+1 ? 'bg-green-600' : 'bg-slate-700'
              }`}>{step > i+1 ? '✓' : i+1}</span>
              {label}
              {i === 0 && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 text-slate-700"><path d="M9 18l6-6-6-6" strokeLinecap="round"/></svg>}
            </div>
          ))}
        </div>

        {error && (
          <div className="mx-7 mt-4 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-[13.5px]">{error}</div>
        )}

        {step === 1 && (
          <form onSubmit={handleAssign} className="px-7 py-5 space-y-4">
            {/* Summary */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-slate-800/60 rounded-xl border border-white/[0.06]">
              {[
                ['Client',   trip?.client_name],
                ['Pax',      trip?.pax_count],
                ['Departs',  trip ? new Date(trip.departure_time).toLocaleString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}) : ''],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-[11.5px] text-slate-500 font-semibold uppercase tracking-wide mb-1">{k}</p>
                  <p className="text-[14px] text-slate-200 font-medium">{v}</p>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-[13.5px] font-semibold text-slate-300 mb-2">Aircraft *</label>
              <select value={form.aircraft_id} onChange={e => set('aircraft_id', e.target.value)} className="input">
                <option value="">— Select aircraft —</option>
                {availability.aircraft.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.tail_number} · {a.make_model} · {a.seats} seats · Based {a.base_airport}
                  </option>
                ))}
              </select>
              {availability.aircraft.length === 0 && (
                <p className="text-amber-400 text-[13px] mt-1.5">No aircraft available for this time window</p>
              )}
            </div>

            <div>
              <label className="block text-[13.5px] font-semibold text-slate-300 mb-2">Captain *</label>
              <select value={form.captain_id} onChange={e => set('captain_id', e.target.value)} className="input" disabled={!form.aircraft_id}>
                <option value="">— Select captain —</option>
                {captains.map(c => <option key={c.id} value={c.id}>{c.name} · {c.certificate}</option>)}
              </select>
              {form.aircraft_id && captains.length === 0 && (
                <p className="text-amber-400 text-[13px] mt-1.5">No captains available with required type rating ({selectedAc?.type_code})</p>
              )}
            </div>

            <div>
              <label className="block text-[13.5px] font-semibold text-slate-300 mb-2">First Officer <span className="text-slate-500 font-normal">(optional)</span></label>
              <select value={form.fo_id} onChange={e => set('fo_id', e.target.value)} className="input" disabled={!form.aircraft_id}>
                <option value="">— None —</option>
                {fos.map(c => <option key={c.id} value={c.id}>{c.name} · {c.certificate}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[13.5px] font-semibold text-slate-300 mb-2">Fuel Plan</label>
                <input value={form.fuel_plan} onChange={e => set('fuel_plan', e.target.value)}
                  placeholder="e.g. KTEB-KMIA IFR FL350" className="input" />
              </div>
              <div>
                <label className="block text-[13.5px] font-semibold text-slate-300 mb-2">Alternate Airport</label>
                <input value={form.alternate_airport} onChange={e => set('alternate_airport', e.target.value)}
                  placeholder="e.g. KFLL" className="input" style={{fontFamily:"'JetBrains Mono',monospace"}} />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
                {loading ? 'Dispatching…' : 'Assign & Continue →'}
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="px-7 py-5 space-y-5">
            <div className="p-5 bg-slate-800/60 rounded-xl border border-white/[0.06]">
              <p className="text-[14px] font-semibold text-slate-200 mb-4">Flight Release Checklist</p>
              <div className="space-y-4">
                {[
                  { key: 'weather_checked', label: 'Weather briefing completed', sub: 'Destination, alternate, and en-route weather reviewed' },
                  { key: 'notam_checked',   label: 'NOTAMs reviewed',            sub: 'Departure, en-route, and destination NOTAMs checked' },
                ].map(({ key, label, sub }) => (
                  <label key={key} className="flex items-start gap-4 cursor-pointer group">
                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                      form[key] ? 'bg-green-600 border-green-500' : 'border-slate-600 group-hover:border-slate-500'
                    }`} onClick={() => set(key, !form[key])}>
                      {form[key] && <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" className="w-3.5 h-3.5"><path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                    </div>
                    <div>
                      <p className={`text-[14px] font-medium transition-colors ${form[key] ? 'text-green-400' : 'text-slate-300'}`}>{label}</p>
                      <p className="text-[12.5px] text-slate-500 mt-0.5">{sub}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[13.5px] font-semibold text-slate-300 mb-2">Released By</label>
              <input value={form.released_by} onChange={e => set('released_by', e.target.value)} className="input" />
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button onClick={onClose} className="btn-secondary">Skip for Now</button>
              <button onClick={handleRelease}
                disabled={loading || !form.weather_checked || !form.notam_checked}
                className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                  <path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {loading ? 'Releasing…' : 'Issue Flight Release'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
