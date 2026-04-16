const express = require('express');
const db = require('../db');
const router = express.Router();

// GET /api/dispatch/availability?departure=ISO&return=ISO&pax=N
router.get('/availability', (req, res) => {
  const { departure, return: ret, pax = 1 } = req.query;
  if (!departure) return res.status(400).json({ error: 'departure time required' });

  const depTs  = new Date(departure).getTime();
  const retTs  = ret ? new Date(ret).getTime() : depTs + 4 * 3600000;

  // Find trips that overlap this time window (and aren't done/cancelled)
  const busyTripIds = new Set(
    db.all('trips', t =>
      !['completed','cancelled'].includes(t.status) &&
      new Date(t.departure_time).getTime() < retTs &&
      new Date(t.return_time || new Date(t.departure_time).getTime() + 4 * 3600000).getTime() > depTs
    ).map(t => t.id)
  );

  // Assignments for those trips
  const busyAircraftIds = new Set();
  const busyCrewIds     = new Set();
  db.all('assignments', a => busyTripIds.has(a.trip_id)).forEach(a => {
    if (a.aircraft_id) busyAircraftIds.add(a.aircraft_id);
    if (a.captain_id)  busyCrewIds.add(a.captain_id);
    if (a.fo_id)       busyCrewIds.add(a.fo_id);
  });

  const aircraft = db.all('aircraft', a =>
    a.status === 'available' &&
    a.seats >= Number(pax) &&
    !busyAircraftIds.has(a.id)
  );

  const crew = db.all('crew', c =>
    c.status === 'available' &&
    !busyCrewIds.has(c.id)
  );

  crew.sort((a, b) => b.role.localeCompare(a.role) || a.name.localeCompare(b.name));
  res.json({ aircraft, crew });
});

// GET /api/dispatch/:tripId
router.get('/:tripId', (req, res) => {
  const tripId     = Number(req.params.tripId);
  const assignment = db.findOne('assignments', a => a.trip_id === tripId);
  if (!assignment) return res.json(null);

  const aircraft = db.find('aircraft', assignment.aircraft_id);
  const captain  = db.find('crew', assignment.captain_id);
  const fo       = assignment.fo_id ? db.find('crew', assignment.fo_id) : null;

  res.json({
    ...assignment,
    tail_number:    aircraft?.tail_number,
    make_model:     aircraft?.make_model,
    type_code:      aircraft?.type_code,
    captain_name:   captain?.name,
    captain_cert:   captain?.cert_number,
    fo_name:        fo?.name,
    fo_cert:        fo?.cert_number,
  });
});

// POST /api/dispatch
router.post('/', (req, res) => {
  const { trip_id, aircraft_id, captain_id, fo_id, fuel_plan, alternate_airport, notes } = req.body;
  if (!trip_id || !aircraft_id || !captain_id) {
    return res.status(400).json({ error: 'trip_id, aircraft_id and captain_id are required' });
  }

  // Remove existing assignment for this trip
  const existing = db.findOne('assignments', a => a.trip_id === Number(trip_id));
  if (existing) db.remove('assignments', existing.id);

  const assignment = db.insert('assignments', {
    trip_id: Number(trip_id),
    aircraft_id: Number(aircraft_id),
    captain_id: Number(captain_id),
    fo_id: fo_id ? Number(fo_id) : null,
    fuel_plan: fuel_plan || null,
    alternate_airport: alternate_airport || null,
    weather_checked: false,
    notam_checked: false,
    release_status: 'pending',
    released_by: null,
    released_at: null,
    notes: notes || null,
  });

  // Advance trip to dispatched
  db.update('trips', Number(trip_id), { status: 'dispatched' });

  res.status(201).json(assignment);
});

// PATCH /api/dispatch/:id
router.patch('/:id', (req, res) => {
  const allowed = ['weather_checked','notam_checked','fuel_plan','alternate_airport','notes'];
  const patch = {};
  allowed.forEach(k => { if (k in req.body) patch[k] = req.body[k]; });
  const updated = db.update('assignments', Number(req.params.id), patch);
  if (!updated) return res.status(404).json({ error: 'Assignment not found' });
  res.json(updated);
});

// POST /api/dispatch/:id/release
router.post('/:id/release', (req, res) => {
  const { released_by = 'Dispatcher' } = req.body || {};
  const assignment = db.find('assignments', Number(req.params.id));
  if (!assignment) return res.status(404).json({ error: 'Assignment not found' });
  if (!assignment.weather_checked || !assignment.notam_checked) {
    return res.status(400).json({ error: 'Complete weather and NOTAM checks first' });
  }
  const updated = db.update('assignments', assignment.id, {
    release_status: 'released',
    released_by,
    released_at: new Date().toISOString(),
  });
  res.json(updated);
});

module.exports = router;
