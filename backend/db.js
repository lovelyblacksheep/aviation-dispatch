/**
 * Lightweight JSON-file datastore.
 * Tables: aircraft, crew, trips, assignments
 * No native compilation needed — works everywhere Node runs.
 */
const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.json');

function loadFromDisk() {
  try { return JSON.parse(fs.readFileSync(DB_PATH, 'utf8')); } catch { return null; }
}
function saveToDisk() {
  fs.writeFileSync(DB_PATH, JSON.stringify(_db, null, 2));
}

// In-memory state
let _db = loadFromDisk() || { _seq: { aircraft:0, crew:0, trips:0, assignments:0 }, aircraft:[], crew:[], trips:[], assignments:[] };

function nextId(table) { return ++_db._seq[table]; }

// ─── Generic CRUD helpers ─────────────────────────────────────────────────
const db = {
  all(table, pred)  { return pred ? _db[table].filter(pred) : [..._db[table]]; },
  find(table, id)   { return _db[table].find(r => r.id === id) || null; },
  findOne(table, p) { return _db[table].find(p) || null; },
  insert(table, data) {
    const row = { id: nextId(table), ...data, created_at: new Date().toISOString() };
    _db[table].push(row);
    saveToDisk();
    return row;
  },
  update(table, id, patch) {
    const idx = _db[table].findIndex(r => r.id === id);
    if (idx < 0) return null;
    _db[table][idx] = { ..._db[table][idx], ...patch, updated_at: new Date().toISOString() };
    saveToDisk();
    return _db[table][idx];
  },
  remove(table, id) {
    const before = _db[table].length;
    _db[table] = _db[table].filter(r => r.id !== id);
    if (_db[table].length !== before) { saveToDisk(); return true; }
    return false;
  },
};

// ─── Seed (runs once when data.json doesn't exist) ─────────────────────────
if (!loadFromDisk()) {
  const now = new Date();
  const h   = hrs => new Date(now.getTime() + hrs * 3600000).toISOString().slice(0, 16);

  [
    { tail_number:'N135CJ', make_model:'Cessna Citation CJ3+',   type_code:'CE-525S',  seats:7, range_nm:1800, status:'available',   base_airport:'KTEB', next_maint_date:'2026-05-15', notes:'RVSM equipped, Gogo WiFi' },
    { tail_number:'N350KA', make_model:'Beechcraft King Air 350', type_code:'BE-300',   seats:9, range_nm:1800, status:'in_flight',   base_airport:'KTEB', next_maint_date:'2026-06-01', notes:'100hr due next month' },
    { tail_number:'N300EM', make_model:'Embraer Phenom 300E',     type_code:'EMB-505',  seats:8, range_nm:2010, status:'available',   base_airport:'KPBI', next_maint_date:'2026-07-10', notes:'Recently painted, excellent condition' },
    { tail_number:'N12PC',  make_model:'Pilatus PC-12 NGX',       type_code:'PC-12',    seats:9, range_nm:1803, status:'maintenance', base_airport:'KDVN', next_maint_date:'2026-04-20', notes:'Annual inspection in progress, ETA 3 days' },
    { tail_number:'N550XL', make_model:'Cessna Citation XLS+',    type_code:'CE-560XL', seats:8, range_nm:1900, status:'available',   base_airport:'KBOS', next_maint_date:'2026-08-01', notes:'FANS/CPDLC equipped' },
  ].forEach(a => db.insert('aircraft', a));

  const dutyStart = new Date(now.getTime() - 4.5 * 3600000).toISOString();
  [
    { name:'Capt. James Wilson',  role:'captain',       certificate:'ATP', cert_number:'ATP-2847391', type_ratings:['CE-525S','BE-300','EMB-505'],            status:'available',     duty_start:null,      duty_hours:0,    max_duty_hrs:14, phone:'555-201-4400', email:'j.wilson@operator.com',  notes:null },
    { name:'Capt. Sarah Chen',    role:'captain',       certificate:'ATP', cert_number:'ATP-1923847', type_ratings:['CE-525S','CE-560XL'],                    status:'on_duty',       duty_start:dutyStart, duty_hours:4.5,  max_duty_hrs:14, phone:'555-201-4401', email:'s.chen@operator.com',    notes:null },
    { name:'F/O Michael Torres',  role:'first_officer', certificate:'CPL', cert_number:'CPL-9384756', type_ratings:['CE-525S','BE-300'],                      status:'available',     duty_start:null,      duty_hours:0,    max_duty_hrs:14, phone:'555-201-4402', email:'m.torres@operator.com',  notes:null },
    { name:'Capt. Lisa Park',     role:'captain',       certificate:'ATP', cert_number:'ATP-7364829', type_ratings:['PC-12','BE-300'],                        status:'rest_required', duty_start:null,      duty_hours:14.2, max_duty_hrs:14, phone:'555-201-4403', email:'l.park@operator.com',    notes:null },
    { name:'F/O David Kim',       role:'first_officer', certificate:'CPL', cert_number:'CPL-5647382', type_ratings:['CE-525S','EMB-505'],                     status:'available',     duty_start:null,      duty_hours:0,    max_duty_hrs:14, phone:'555-201-4404', email:'d.kim@operator.com',     notes:null },
    { name:'Capt. Robert Hayes',  role:'both',          certificate:'ATP', cert_number:'ATP-3847291', type_ratings:['CE-525S','CE-560XL','EMB-505','BE-300'], status:'vacation',      duty_start:null,      duty_hours:0,    max_duty_hrs:14, phone:'555-201-4405', email:'r.hayes@operator.com',   notes:null },
  ].forEach(c => db.insert('crew', c));

  const year = now.getFullYear();
  [
    { request_number:`REQ-${year}-001`, client_name:'Goldman Sachs PE',       client_phone:'212-555-0100', client_email:'travel@gs-pe.com',           departure_airport:'KTEB', arrival_airport:'KMIA', departure_time:h(3),   return_time:h(11),  pax_count:4, cargo_lbs:120, trip_type:'round_trip', status:'confirmed',  special_requests:'Catering for 4, vegetarian option', notes:'Repeat client – VIP' },
    { request_number:`REQ-${year}-002`, client_name:'Harrison Family Office',  client_phone:'617-555-0200', client_email:'flights@harrisonfamily.com', departure_airport:'KBOS', arrival_airport:'KASE', departure_time:h(6),   return_time:h(78),  pax_count:6, cargo_lbs:250, trip_type:'round_trip', status:'dispatched', special_requests:'Ski equipment, 2 dogs',             notes:'Annual Aspen ski trip' },
    { request_number:`REQ-${year}-003`, client_name:'Meridian Capital',        client_phone:'305-555-0300', client_email:'aviation@meridian.com',      departure_airport:'KPBI', arrival_airport:'KTEB', departure_time:h(-2),  return_time:null,   pax_count:3, cargo_lbs:0,   trip_type:'one_way',    status:'in_flight',  special_requests:null,                               notes:'En route, ETA 45 min' },
    { request_number:`REQ-${year}-004`, client_name:'Apex Tech Ventures',      client_phone:'415-555-0400', client_email:'exec@apextech.vc',           departure_airport:'KSFO', arrival_airport:'KORD', departure_time:h(24),  return_time:h(32),  pax_count:5, cargo_lbs:50,  trip_type:'round_trip', status:'requested',  special_requests:'Secure WiFi, board materials',     notes:'New client – follow up on quote' },
    { request_number:`REQ-${year}-005`, client_name:'Blue Ridge Investments',   client_phone:'704-555-0500', client_email:'ops@blueridge.com',          departure_airport:'KCLT', arrival_airport:'KDCA', departure_time:h(48),  return_time:h(54),  pax_count:2, cargo_lbs:0,   trip_type:'round_trip', status:'quoted',     special_requests:null,                               notes:'Awaiting client confirmation' },
    { request_number:`REQ-${year}-006`, client_name:'Pinnacle Health Systems',  client_phone:'312-555-0600', client_email:'travel@pinnaclehealth.org',  departure_airport:'KMDW', arrival_airport:'KMSP', departure_time:h(-6),  return_time:null,   pax_count:7, cargo_lbs:180, trip_type:'one_way',    status:'completed',  special_requests:'Medical equipment onboard',        notes:'Completed without incident' },
  ].forEach(t => db.insert('trips', t));

  const dispatchedTrip = db.findOne('trips', t => t.request_number === `REQ-${year}-002`);
  const xlAircraft     = db.findOne('aircraft', a => a.tail_number === 'N550XL');
  const capt           = db.findOne('crew', c => c.cert_number === 'ATP-2847391');
  const fo             = db.findOne('crew', c => c.cert_number === 'CPL-9384756');
  db.insert('assignments', {
    trip_id: dispatchedTrip.id, aircraft_id: xlAircraft.id,
    captain_id: capt.id, fo_id: fo.id,
    fuel_plan: 'KBOS-KASE IFR FL280', alternate_airport: 'KGJT',
    weather_checked: true, notam_checked: true,
    release_status: 'released', released_by: 'Dispatch – J. Morrison',
    released_at: new Date().toISOString(), notes: null,
  });
}

module.exports = db;
