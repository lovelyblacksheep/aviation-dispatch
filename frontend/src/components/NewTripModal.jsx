import { useState } from 'react';
import { api } from '../api';

const defaultForm = {
  client_name: '', client_phone: '', client_email: '',
  departure_airport: '', arrival_airport: '',
  departure_time: '', return_time: '',
  pax_count: 1, cargo_lbs: 0, trip_type: 'one_way',
  special_requests: '', notes: '',
};

export default function NewTripModal({ onClose, onCreated }) {
  const [form, setForm]     = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.client_name || !form.departure_airport || !form.arrival_airport || !form.departure_time)
      return setError('Client name, airports, and departure time are required');
    setLoading(true);
    try {
      await api.createTrip({
        ...form,
        pax_count: Number(form.pax_count),
        cargo_lbs: Number(form.cargo_lbs),
        return_time: form.trip_type === 'one_way' ? undefined : form.return_time || undefined,
      });
      onCreated(); onClose();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  const Field = ({ label, required, children }) => (
    <div>
      <label className="block text-[13.5px] font-semibold text-slate-300 mb-2">
        {label}{required && <span className="text-blue-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#141e30] border border-white/[0.1] rounded-2xl w-full max-w-2xl shadow-2xl max-h-[92vh] flex flex-col fade-in"
        style={{boxShadow:'0 25px 60px rgba(0,0,0,0.6)'}}>

        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 flex-shrink-0"
          style={{borderBottom:'1px solid rgba(255,255,255,0.07)'}}>
          <div>
            <h2 className="text-[18px] font-bold text-white">New Trip Request</h2>
            <p className="text-[13.5px] text-slate-400 mt-0.5">Fill in the details to log a new charter request</p>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-700/60 hover:bg-slate-600 text-slate-400 hover:text-white transition-colors text-xl leading-none">
            ×
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-7 py-6 space-y-6">
          {error && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-[13.5px]">{error}</div>
          )}

          {/* Client */}
          <div>
            <p className="text-[11.5px] font-bold text-slate-500 uppercase tracking-widest mb-3">Client Information</p>
            <div className="space-y-3">
              <Field label="Client / Company Name" required>
                <input value={form.client_name} onChange={e => set('client_name', e.target.value)}
                  className="input" placeholder="Goldman Sachs PE" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Phone">
                  <input value={form.client_phone} onChange={e => set('client_phone', e.target.value)}
                    className="input" placeholder="212-555-0100" />
                </Field>
                <Field label="Email">
                  <input type="email" value={form.client_email} onChange={e => set('client_email', e.target.value)}
                    className="input" placeholder="travel@client.com" />
                </Field>
              </div>
            </div>
          </div>

          {/* Flight details */}
          <div>
            <p className="text-[11.5px] font-bold text-slate-500 uppercase tracking-widest mb-3">Flight Details</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Departure Airport" required>
                <input value={form.departure_airport} onChange={e => set('departure_airport', e.target.value.toUpperCase())}
                  className="input" placeholder="KTEB" maxLength={4}
                  style={{fontFamily:"'JetBrains Mono',monospace", letterSpacing:'0.1em'}} />
              </Field>
              <Field label="Arrival Airport" required>
                <input value={form.arrival_airport} onChange={e => set('arrival_airport', e.target.value.toUpperCase())}
                  className="input" placeholder="KMIA" maxLength={4}
                  style={{fontFamily:"'JetBrains Mono',monospace", letterSpacing:'0.1em'}} />
              </Field>
              <Field label="Trip Type">
                <select value={form.trip_type} onChange={e => set('trip_type', e.target.value)} className="input">
                  <option value="one_way">One Way</option>
                  <option value="round_trip">Round Trip</option>
                  <option value="multi_leg">Multi Leg</option>
                </select>
              </Field>
              <Field label="Departure Date / Time" required>
                <input type="datetime-local" value={form.departure_time} onChange={e => set('departure_time', e.target.value)}
                  className="input" />
              </Field>
              {form.trip_type !== 'one_way' && (
                <Field label="Return Date / Time">
                  <input type="datetime-local" value={form.return_time} onChange={e => set('return_time', e.target.value)}
                    className="input" />
                </Field>
              )}
              <Field label="Passengers">
                <input type="number" min={1} max={19} value={form.pax_count} onChange={e => set('pax_count', e.target.value)}
                  className="input" />
              </Field>
              <Field label="Cargo (lbs)">
                <input type="number" min={0} value={form.cargo_lbs} onChange={e => set('cargo_lbs', e.target.value)}
                  className="input" />
              </Field>
            </div>
          </div>

          {/* Notes */}
          <div>
            <p className="text-[11.5px] font-bold text-slate-500 uppercase tracking-widest mb-3">Additional Info</p>
            <div className="space-y-3">
              <Field label="Special Requests">
                <input value={form.special_requests} onChange={e => set('special_requests', e.target.value)}
                  className="input" placeholder="Catering, pets, medical equipment, WiFi…" />
              </Field>
              <Field label="Internal Notes">
                <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2}
                  className="input resize-none" placeholder="Dispatcher notes…" />
              </Field>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-7 py-5 flex-shrink-0"
          style={{borderTop:'1px solid rgba(255,255,255,0.07)'}}>
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSubmit} disabled={loading} className="btn-primary disabled:opacity-50">
            {loading ? 'Creating…' : 'Create Trip Request'}
          </button>
        </div>
      </div>
    </div>
  );
}
