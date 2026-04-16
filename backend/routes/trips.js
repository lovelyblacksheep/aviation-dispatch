const express = require('express');
const db = require('../db');
const router = express.Router();

function joinTrip(trip) {
  if (!trip) return null;
  const assignment = db.findOne('assignments', a => a.trip_id === trip.id);
  const aircraft   = assignment ? db.find('aircraft', assignment.aircraft_id) : null;
  const captain    = assignment ? db.find('crew', assignment.captain_id) : null;
  const fo         = assignment && assignment.fo_id ? db.find('crew', assignment.fo_id) : null;
  return {
    ...trip,
    tail_number:   aircraft?.tail_number || null,
    make_model:    aircraft?.make_model  || null,
    type_code:     aircraft?.type_code   || null,
    captain_name:  captain?.name         || null,
    fo_name:       fo?.name              || null,
    assignment_id: assignment?.id        || null,
    fuel_plan:     assignment?.fuel_plan || null,
    alternate_airport: assignment?.alternate_airport || null,
    weather_checked:   assignment?.weather_checked   || false,
    notam_checked:     assignment?.notam_checked     || false,
    release_status:    assignment?.release_status    || null,
    released_by:       assignment?.released_by       || null,
    released_at:       assignment?.released_at       || null,
  };
}

// GET /api/trips?status=...
router.get('/', (req, res) => {
  const { status } = req.query;
  const statuses = status ? status.split(',') : null;
  let trips = db.all('trips', statuses ? t => statuses.includes(t.status) : null);
  trips.sort((a, b) => new Date(a.departure_time) - new Date(b.departure_time));
  res.json(trips.map(joinTrip));
});

// GET /api/trips/:id
router.get('/:id', (req, res) => {
  const trip = db.find('trips', Number(req.params.id));
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  res.json(joinTrip(trip));
});

// POST /api/trips
router.post('/', (req, res) => {
  const {
    client_name, client_phone, client_email,
    departure_airport, arrival_airport, departure_time, return_time,
    pax_count = 1, cargo_lbs = 0, trip_type = 'one_way',
    special_requests, notes
  } = req.body;

  const year = new Date().getFullYear();
  const count = db.all('trips').length + 1;
  const request_number = `REQ-${year}-${String(count).padStart(3, '0')}`;

  const trip = db.insert('trips', {
    request_number, client_name, client_phone: client_phone || null,
    client_email: client_email || null,
    departure_airport, arrival_airport, departure_time,
    return_time: return_time || null,
    pax_count: Number(pax_count), cargo_lbs: Number(cargo_lbs),
    trip_type, status: 'requested',
    special_requests: special_requests || null,
    notes: notes || null,
  });
  res.status(201).json(trip);
});

// PATCH /api/trips/:id
router.patch('/:id', (req, res) => {
  const allowed = ['status','client_name','client_phone','client_email','departure_airport',
    'arrival_airport','departure_time','return_time','pax_count','cargo_lbs','trip_type',
    'special_requests','notes'];
  const patch = {};
  allowed.forEach(k => { if (k in req.body) patch[k] = req.body[k]; });
  if (!Object.keys(patch).length) return res.status(400).json({ error: 'No valid fields' });

  const updated = db.update('trips', Number(req.params.id), patch);
  if (!updated) return res.status(404).json({ error: 'Trip not found' });
  res.json(updated);
});

// DELETE /api/trips/:id
router.delete('/:id', (req, res) => {
  db.remove('trips', Number(req.params.id));
  res.json({ ok: true });
});

module.exports = router;
