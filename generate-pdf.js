const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'Aivation-Dispatch-Overview.pdf');
const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true });
doc.pipe(fs.createWriteStream(OUT));

// ─── Colors ────────────────────────────────────────────────────────────────
const BG       = '#0B1120';
const BLUE     = '#3B82F6';
const GREEN    = '#22C55E';
const AMBER    = '#F59E0B';
const PURPLE   = '#A855F7';
const TEAL     = '#14B8A6';
const WHITE    = '#FFFFFF';
const MUTED    = '#94A3B8';
const CARD     = '#1E293B';
const BORDER   = '#334155';

const W = doc.page.width;   // 595
const M = 50;               // margin
const CW = W - M * 2;       // content width = 495

// ─── Helpers ───────────────────────────────────────────────────────────────
function fillPage() {
  doc.rect(0, 0, W, doc.page.height).fill(BG);
}

function hline(y, color = BORDER, opacity = 1) {
  doc.save().strokeColor(color).strokeOpacity(opacity)
     .moveTo(M, y).lineTo(W - M, y).lineWidth(0.5).stroke().restore();
}

function accentBar(h = doc.page.height) {
  doc.rect(0, 0, 4, h).fill(BLUE);
}

function sectionTitle(text, y) {
  doc.save()
     .fontSize(10).fillColor(BLUE).font('Helvetica-Bold')
     .text(text.toUpperCase(), M, y, { characterSpacing: 1.5 })
     .restore();
  hline(y + 16, BLUE, 0.4);
  return y + 26;
}

function badge(text, x, y, color = BLUE) {
  const pad = 6;
  const tw  = doc.fontSize(8).font('Helvetica-Bold').widthOfString(text);
  doc.roundedRect(x, y - 2, tw + pad * 2, 16, 4).fill(color + '33');
  doc.fillColor(color).fontSize(8).font('Helvetica-Bold')
     .text(text, x + pad, y + 1, { lineBreak: false });
  return x + tw + pad * 2 + 6;
}

function dot(x, y, color = BLUE) {
  doc.circle(x, y + 5, 3).fill(color);
}

function card(x, y, w, h, fillColor = CARD) {
  doc.roundedRect(x, y, w, h, 6)
     .fillAndStroke(fillColor, BORDER);
}

// ══════════════════════════════════════════════════════════════════════════
// PAGE 1 — Cover
// ══════════════════════════════════════════════════════════════════════════
fillPage();

// Top blue strip
doc.rect(0, 0, W, 6).fill(BLUE);

// Big airplane watermark
doc.save().fillColor(BLUE).fillOpacity(0.05).fontSize(320)
   .font('Helvetica-Bold').text('✈', -60, 80, { lineBreak: false }).restore();

// Tag line
doc.save().fontSize(10).fillColor(BLUE).font('Helvetica-Bold')
   .text('PART 135 CHARTER OPERATIONS', M, 90, { characterSpacing: 2 }).restore();

// Main title
doc.save().fontSize(46).fillColor(WHITE).font('Helvetica-Bold')
   .text('Aivation', M, 115).restore();
doc.save().fontSize(46).fillColor(BLUE).font('Helvetica-Bold')
   .text('Dispatch', M, 158).restore();

// Subtitle
doc.save().fontSize(15).fillColor(MUTED).font('Helvetica')
   .text('Dispatch & Scheduling MVP for Part 135 Operators', M, 218).restore();

hline(250, BORDER);

// Summary box
card(M, 265, CW, 90, '#162032');
doc.save().fontSize(11).fillColor(MUTED).font('Helvetica')
   .text(
     'A full-stack web application that helps FAA Part 135 charter operators manage trip\n' +
     'requests, aircraft availability, crew assignments, and flight release workflows —\n' +
     'replacing spreadsheets and legacy tools with a modern, real-time dispatch platform.',
     M + 20, 280, { width: CW - 40, lineGap: 4 }
   ).restore();

// KPI strip
const kpis = [
  { val: '5',      label: 'App Pages' },
  { val: '6',      label: 'Aircraft' },
  { val: '6',      label: 'Crew Members' },
  { val: '6',      label: 'Demo Trips' },
  { val: 'REST',   label: 'API Design' },
];
const kw = CW / kpis.length;
kpis.forEach((k, i) => {
  const x = M + i * kw;
  card(x + 4, 375, kw - 8, 64, '#1a2640');
  doc.save().fontSize(22).fillColor(BLUE).font('Helvetica-Bold')
     .text(k.val, x + 4, 390, { width: kw - 8, align: 'center' }).restore();
  doc.save().fontSize(8).fillColor(MUTED).font('Helvetica')
     .text(k.label, x + 4, 416, { width: kw - 8, align: 'center' }).restore();
});

// Tech stack badges
let bx = M;
const by = 460;
doc.save().fontSize(9).fillColor(MUTED).font('Helvetica').text('Stack:', M, by + 2, { continued: false }).restore();
bx = M + 38;
[['React 18', BLUE], ['Vite', TEAL], ['Tailwind CSS', PURPLE],
 ['Node.js', GREEN], ['Express', AMBER]].forEach(([t, c]) => {
  bx = badge(t, bx, by, c);
});

// How to run box
card(M, 490, CW, 80, '#0f1e35');
doc.save().fontSize(9).fillColor(BLUE).font('Helvetica-Bold').text('HOW TO RUN', M + 16, 502).restore();
doc.save().fontSize(9).fillColor(MUTED).font('Helvetica')
   .text('cd backend  →  node server.js       (API on http://localhost:3001)', M + 16, 518).restore();
doc.save().fontSize(9).fillColor(MUTED).font('Helvetica')
   .text('cd frontend →  npm run dev          (UI  on http://127.0.0.1:5173)', M + 16, 533).restore();
doc.save().fontSize(9).fillColor(AMBER).font('Helvetica')
   .text('No database install needed — data auto-saves to backend/data.json', M + 16, 550).restore();

// Footer
doc.rect(0, doc.page.height - 28, W, 28).fill('#060d1a');
doc.save().fontSize(8).fillColor(MUTED).font('Helvetica')
   .text('Aivation Dispatch  ·  Full-Stack MVP  ·  FAA Part 135 Operations',
         0, doc.page.height - 18, { width: W, align: 'center' }).restore();

// ══════════════════════════════════════════════════════════════════════════
// PAGE 2 — Features & Workflow
// ══════════════════════════════════════════════════════════════════════════
doc.addPage();
fillPage();
accentBar();
doc.rect(0, 0, W, 6).fill(BLUE);

// Page title
doc.save().fontSize(22).fillColor(WHITE).font('Helvetica-Bold')
   .text('Features & Workflow', M, 28).restore();
hline(58, BORDER);

let y = 70;

// ── 5 App Pages ──
y = sectionTitle('Application Pages', y);

const pages = [
  { name: 'Dashboard',      color: GREEN,  desc: 'Live KPIs: active trips, available aircraft, crew status. Today\'s schedule and items needing attention.' },
  { name: 'Trip Requests',  color: BLUE,   desc: 'Full CRUD for charter requests. Filter by status, expand for details, one-click status transitions.' },
  { name: 'Fleet',          color: AMBER,  desc: 'Aircraft cards with specs (seats, range, base). Status management with maintenance countdown alerts.' },
  { name: 'Crew Roster',    color: PURPLE, desc: 'Pilot roster with duty-time progress bars (FAR 135.265 — 14h limit). Type ratings per crew member.' },
  { name: 'Timeline',       color: TEAL,   desc: 'Visual Gantt chart per aircraft. 12h/24h/48h window. Hover tooltips. Live "now" indicator line.' },
];

pages.forEach((p, i) => {
  const px = M;
  const pw = CW;
  const ph = 44;
  const py = y + i * (ph + 5);
  card(px, py, pw, ph, '#162032');
  doc.rect(px, py, 5, ph).fill(p.color).roundedRect(px, py, 5, ph, 3).fill(p.color);
  doc.save().fontSize(11).fillColor(WHITE).font('Helvetica-Bold')
     .text(p.name, px + 18, py + 8).restore();
  doc.save().fontSize(9).fillColor(MUTED).font('Helvetica')
     .text(p.desc, px + 18, py + 24, { width: pw - 30 }).restore();
});

y = y + pages.length * 49 + 10;

// ── Trip Lifecycle ──
y = sectionTitle('Trip Status Lifecycle', y);

const statuses = [
  { label: 'Requested', color: '#475569' },
  { label: 'Quoted',    color: BLUE },
  { label: 'Confirmed', color: AMBER },
  { label: 'Dispatched',color: PURPLE },
  { label: 'In Flight', color: GREEN },
  { label: 'Completed', color: TEAL },
];

const sw = CW / statuses.length;
statuses.forEach((s, i) => {
  const sx = M + i * sw;
  const bw = sw - 8;
  doc.roundedRect(sx + 4, y, bw, 26, 5).fill(s.color + '40');
  doc.save().fontSize(8.5).fillColor(WHITE).font('Helvetica-Bold')
     .text(s.label, sx + 4, y + 8, { width: bw, align: 'center' }).restore();
  if (i < statuses.length - 1) {
    doc.save().fillColor(MUTED).fontSize(12)
       .text('→', sx + sw - 4, y + 6, { lineBreak: false }).restore();
  }
});

y += 36;

doc.save().fontSize(8.5).fillColor(MUTED).font('Helvetica')
   .text('Cancelled is also available at any stage before In Flight.', M, y).restore();
y += 22;

// ── Dispatch Steps ──
y = sectionTitle('Dispatch & Release Process', y);

const steps = [
  { n: '1', title: 'Trip Confirmed',     desc: 'Client confirms the quote. Trip moves to Confirmed status.' },
  { n: '2', title: 'Assign Resources',   desc: 'Dispatcher selects available aircraft (seat + schedule check) and a qualified crew member (type rating match).' },
  { n: '3', title: 'Flight Plan',        desc: 'Add fuel plan (e.g. KTEB-KMIA IFR FL350) and alternate airport.' },
  { n: '4', title: 'Release Checklist',  desc: 'Dispatcher confirms weather briefing reviewed and NOTAMs checked for all airports.' },
  { n: '5', title: 'Issue Release',      desc: 'Flight release is issued. Trip status → Dispatched / Released. Crew is notified.' },
];

steps.forEach((s, i) => {
  const sx = M;
  const sy = y + i * 32;
  doc.circle(sx + 9, sy + 10, 9).fill(BLUE + '33');
  doc.save().fontSize(9).fillColor(BLUE).font('Helvetica-Bold')
     .text(s.n, sx + 5, sy + 5, { lineBreak: false }).restore();
  doc.save().fontSize(10).fillColor(WHITE).font('Helvetica-Bold')
     .text(s.title, sx + 26, sy + 2, { lineBreak: false }).restore();
  doc.save().fontSize(8.5).fillColor(MUTED).font('Helvetica')
     .text(s.desc, sx + 26, sy + 14, { width: CW - 26 }).restore();
  if (i < steps.length - 1) {
    doc.save().strokeColor(BORDER).lineWidth(0.5)
       .moveTo(sx + 9, sy + 20).lineTo(sx + 9, sy + 32).stroke().restore();
  }
});

// Footer
doc.rect(0, doc.page.height - 28, W, 28).fill('#060d1a');
doc.save().fontSize(8).fillColor(MUTED).font('Helvetica')
   .text('Aivation Dispatch  ·  Full-Stack MVP  ·  FAA Part 135 Operations',
         0, doc.page.height - 18, { width: W, align: 'center' }).restore();

// ══════════════════════════════════════════════════════════════════════════
// PAGE 3 — Tech Stack & Aviation Domain
// ══════════════════════════════════════════════════════════════════════════
doc.addPage();
fillPage();
accentBar();
doc.rect(0, 0, W, 6).fill(BLUE);

doc.save().fontSize(22).fillColor(WHITE).font('Helvetica-Bold')
   .text('Tech Stack & Aviation Domain', M, 28).restore();
hline(58, BORDER);

y = 70;

// ── Tech Stack ──
y = sectionTitle('Technical Architecture', y);

const stackCols = [
  {
    title: 'Frontend', color: BLUE,
    items: ['React 18 — component-based UI', 'Vite — fast dev server + HMR', 'Tailwind CSS — utility-first styling', 'React Router v6 — client-side routing', 'JetBrains Mono — monospace for codes'],
  },
  {
    title: 'Backend', color: GREEN,
    items: ['Node.js v22 — runtime', 'Express 4 — REST API framework', 'JSON file store — zero-setup persistence', 'CORS middleware — cross-origin support', 'Vite proxy — /api → localhost:3001'],
  },
  {
    title: 'Design', color: PURPLE,
    items: ['Dark navy theme (#0B1120)', 'Inter font (Google Fonts)', 'Status badges — color-coded per state', 'Gantt timeline — pure CSS/div layout', 'Modals — backdrop blur, glass style'],
  },
];

const colW = (CW - 20) / 3;
stackCols.forEach((col, i) => {
  const cx = M + i * (colW + 10);
  const ch = 150;
  card(cx, y, colW, ch, '#162032');
  doc.rect(cx, y, colW, 22).fill(col.color + '30')
     .roundedRect(cx, y, colW, 22, 6).fill(col.color + '30');
  doc.save().fontSize(10).fillColor(col.color).font('Helvetica-Bold')
     .text(col.title, cx, y + 6, { width: colW, align: 'center' }).restore();
  col.items.forEach((item, j) => {
    dot(cx + 12, y + 30 + j * 20, col.color);
    doc.save().fontSize(8.5).fillColor(MUTED).font('Helvetica')
       .text(item, cx + 22, y + 28 + j * 20, { width: colW - 28 }).restore();
  });
});

y += 165;

// ── API Endpoints ──
y = sectionTitle('Key API Endpoints', y);

const endpoints = [
  { method: 'GET',    color: GREEN,  path: '/api/trips',                     desc: 'List all trips (joined with assignment data)' },
  { method: 'POST',   color: BLUE,   path: '/api/trips',                     desc: 'Create new trip request (auto-generates REQ number)' },
  { method: 'PATCH',  color: AMBER,  path: '/api/trips/:id',                 desc: 'Update trip — status, client info, flight details' },
  { method: 'GET',    color: GREEN,  path: '/api/dispatch/availability',     desc: 'Available aircraft + crew for a given time window' },
  { method: 'POST',   color: BLUE,   path: '/api/dispatch',                  desc: 'Assign aircraft + crew → advances trip to Dispatched' },
  { method: 'POST',   color: PURPLE, path: '/api/dispatch/:id/release',      desc: 'Issue flight release (requires weather + NOTAM checked)' },
];

endpoints.forEach((e, i) => {
  const ey = y + i * 24;
  doc.roundedRect(M, ey, 46, 16, 3).fill(e.color + '33');
  doc.save().fontSize(7.5).fillColor(e.color).font('Helvetica-Bold')
     .text(e.method, M, ey + 4, { width: 46, align: 'center' }).restore();
  doc.save().fontSize(8.5).fillColor(WHITE).font('Helvetica')
     .text(e.path, M + 54, ey + 3, { lineBreak: false }).restore();
  doc.save().fontSize(8).fillColor(MUTED).font('Helvetica')
     .text(e.desc, M + 54, ey + 13, { lineBreak: false }).restore();
});

y += endpoints.length * 24 + 16;

// ── Aviation Domain ──
y = sectionTitle('Aviation Domain Knowledge', y);

const domain = [
  { icon: '⚖', color: AMBER,  title: 'FAR Part 135',        desc: 'On-demand air charter regulations. Operators hold an Air Carrier Certificate.' },
  { icon: '⏱', color: GREEN,  title: 'Duty Time (135.265)',  desc: 'Max 14-hour duty period. App tracks hours and flags crew at limit.' },
  { icon: '📋', color: BLUE,   title: 'Flight Release (135.63)', desc: 'Required before every flight. Weather + NOTAM check gates the release.' },
  { icon: '✈', color: PURPLE, title: 'Type Ratings (61.31)', desc: 'Pilots need specific ratings per aircraft type. Enforced in dispatch flow.' },
  { icon: '🛫', color: TEAL,   title: 'ICAO Codes',          desc: '4-letter identifiers (KTEB, KMIA, KASE). Used throughout for airports.' },
  { icon: '🔧', color: AMBER,  title: 'Aircraft Status',     desc: 'Available / In Flight / Maintenance / AOG — reflects real-world states.' },
];

const dColW = (CW - 10) / 2;
domain.forEach((d, i) => {
  const col = i % 2;
  const row = Math.floor(i / 2);
  const dx = M + col * (dColW + 10);
  const dy = y + row * 50;
  card(dx, dy, dColW, 44, '#162032');
  doc.save().fontSize(14).text(d.icon, dx + 10, dy + 12, { lineBreak: false }).restore();
  doc.save().fontSize(9.5).fillColor(d.color).font('Helvetica-Bold')
     .text(d.title, dx + 34, dy + 7).restore();
  doc.save().fontSize(8.5).fillColor(MUTED).font('Helvetica')
     .text(d.desc, dx + 34, dy + 20, { width: dColW - 44 }).restore();
});

y += Math.ceil(domain.length / 2) * 50 + 10;

// Footer
doc.rect(0, doc.page.height - 28, W, 28).fill('#060d1a');
doc.save().fontSize(8).fillColor(MUTED).font('Helvetica')
   .text('Aivation Dispatch  ·  Full-Stack MVP  ·  FAA Part 135 Operations',
         0, doc.page.height - 18, { width: W, align: 'center' }).restore();

// ══════════════════════════════════════════════════════════════════════════
doc.end();
console.log(`✅  PDF saved → ${OUT}`);
