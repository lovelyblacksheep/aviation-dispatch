const BASE = '/api';

async function req(url, opts = {}) {
  const res = await fetch(BASE + url, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Trips
  getTrips:      (status) => req(`/trips${status ? `?status=${status}` : ''}`),
  getTrip:       (id)     => req(`/trips/${id}`),
  createTrip:    (data)   => req('/trips',    { method: 'POST',   body: data }),
  updateTrip:    (id, d)  => req(`/trips/${id}`, { method: 'PATCH', body: d }),
  deleteTrip:    (id)     => req(`/trips/${id}`, { method: 'DELETE' }),

  // Aircraft
  getAircraft:   ()       => req('/aircraft'),
  updateAircraft:(id, d)  => req(`/aircraft/${id}`, { method: 'PATCH', body: d }),

  // Crew
  getCrew:       ()       => req('/crew'),
  updateCrew:    (id, d)  => req(`/crew/${id}`,  { method: 'PATCH', body: d }),

  // Dispatch
  getDispatch:      (tripId)  => req(`/dispatch/${tripId}`),
  getAvailability:  (dep, ret, pax) => req(`/dispatch/availability?departure=${dep}&return=${ret || ''}&pax=${pax || 1}`),
  createDispatch:   (data)    => req('/dispatch', { method: 'POST',  body: data }),
  updateDispatch:   (id, d)   => req(`/dispatch/${id}`, { method: 'PATCH', body: d }),
  releaseDispatch:  (id, by)  => req(`/dispatch/${id}/release`, { method: 'POST', body: { released_by: by } }),
};
