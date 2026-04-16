const express = require('express');
const db = require('../db');
const router = express.Router();

router.get('/', (_req, res) => {
  const list = db.all('aircraft');
  list.sort((a, b) => a.base_airport.localeCompare(b.base_airport) || a.tail_number.localeCompare(b.tail_number));
  res.json(list);
});

router.get('/:id', (req, res) => {
  const ac = db.find('aircraft', Number(req.params.id));
  if (!ac) return res.status(404).json({ error: 'Aircraft not found' });
  res.json(ac);
});

router.post('/', (req, res) => {
  const { tail_number, make_model, type_code, seats, range_nm, base_airport, next_maint_date, notes } = req.body;
  const ac = db.insert('aircraft', { tail_number, make_model, type_code, seats: Number(seats), range_nm: Number(range_nm), status: 'available', base_airport, next_maint_date: next_maint_date || null, notes: notes || null });
  res.status(201).json(ac);
});

router.patch('/:id', (req, res) => {
  const allowed = ['tail_number','make_model','type_code','seats','range_nm','status','base_airport','next_maint_date','notes'];
  const patch = {};
  allowed.forEach(k => { if (k in req.body) patch[k] = req.body[k]; });
  const updated = db.update('aircraft', Number(req.params.id), patch);
  if (!updated) return res.status(404).json({ error: 'Aircraft not found' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  db.remove('aircraft', Number(req.params.id));
  res.json({ ok: true });
});

module.exports = router;
