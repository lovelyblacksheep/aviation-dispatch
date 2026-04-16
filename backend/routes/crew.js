const express = require('express');
const db = require('../db');
const router = express.Router();

router.get('/', (_req, res) => {
  const list = db.all('crew');
  list.sort((a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name));
  res.json(list);
});

router.get('/:id', (req, res) => {
  const member = db.find('crew', Number(req.params.id));
  if (!member) return res.status(404).json({ error: 'Crew member not found' });
  res.json(member);
});

router.post('/', (req, res) => {
  const { name, role, certificate, cert_number, type_ratings = [], phone, email, notes } = req.body;
  const member = db.insert('crew', {
    name, role, certificate, cert_number,
    type_ratings: Array.isArray(type_ratings) ? type_ratings : JSON.parse(type_ratings),
    status: 'available', duty_start: null, duty_hours: 0, max_duty_hrs: 14,
    phone: phone || null, email: email || null, notes: notes || null,
  });
  res.status(201).json(member);
});

router.patch('/:id', (req, res) => {
  const allowed = ['name','role','certificate','cert_number','type_ratings','status','duty_start','duty_hours','max_duty_hrs','phone','email','notes'];
  const patch = {};
  allowed.forEach(k => { if (k in req.body) patch[k] = req.body[k]; });
  const updated = db.update('crew', Number(req.params.id), patch);
  if (!updated) return res.status(404).json({ error: 'Crew member not found' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  db.remove('crew', Number(req.params.id));
  res.json({ ok: true });
});

module.exports = router;
