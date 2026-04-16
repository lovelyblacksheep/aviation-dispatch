// generate-ppt.js
// Dependency: pptxgenjs
// Run: npm install pptxgenjs && node generate-ppt.js

'use strict';

const PptxGenJS = require('pptxgenjs');

// ─── Theme constants ──────────────────────────────────────────────────────────
const BG        = '0B1120';
const BLUE      = '3B82F6';
const WHITE     = 'FFFFFF';
const GRAY_LT   = 'CBD5E1';
const GRAY_DK   = '1E293B';
const GRAY_MID  = '334155';
const AMBER     = 'F59E0B';
const GREEN     = '10B981';
const PURPLE    = '8B5CF6';
const TEAL      = '14B8A6';
const FONT      = 'Calibri';

// Pre-blended alpha variants (pptxgenjs only accepts 6-digit hex).
// Formula: blend(color, BG=#0B1120, alpha) per channel.
// e.g. BLUE(3B82F6) @ 20% over BG(0B1120): R=0x0B+0.20*(0x3B-0x0B)=0x15, etc.
const BLUE_18  = '0D1929'; // BLUE @ ~6%  over BG  (watermark)
const BLUE_22  = '101E2F'; // BLUE @ ~13% over BG
const BLUE_33  = '162542'; // BLUE @ ~20% over BG
const BLUE_44  = '1C2C55'; // BLUE @ ~27% over BG
const BLUE_55  = '223368'; // BLUE @ ~33% over BG
const BLUE_66  = '28407E'; // BLUE @ ~40% over BG
const BLUE_88  = '3361AA'; // BLUE @ ~53% over BG

const AMBER_22 = '1D1912'; // AMBER @ ~13% over BG
const AMBER_33 = '2B2416'; // AMBER @ ~20% over BG
const AMBER_44 = '382F1A'; // AMBER @ ~27% over BG
const AMBER_55 = '453A20'; // AMBER @ ~33% over BG
const AMBER_66 = '534526'; // AMBER @ ~40% over BG

const GREEN_44 = '122B28'; // GREEN @ ~27% over BG
const GREEN_55 = '143430'; // GREEN @ ~33% over BG
const GREEN_66 = '163D39'; // GREEN @ ~40% over BG

const PURPLE_22 = '161323'; // PURPLE @ ~13% over BG
const PURPLE_33 = '1F1A31'; // PURPLE @ ~20% over BG
const PURPLE_66 = '3E2F72'; // PURPLE @ ~40% over BG

const TEAL_33  = '112C2B'; // TEAL @ ~20% over BG
const TEAL_66  = '133F3D'; // TEAL @ ~40% over BG
const TEAL_88  = '146C6A'; // TEAL @ ~53% over BG

const WHITE_44 = '727E8D'; // WHITE @ ~27% over BG  (subtle border)
const GRAYLT_CC = 'B5C2D2'; // GRAY_LT @ ~80% (step labels)

// Slide dimensions (LAYOUT_WIDE)
const W = 13.33;
const H = 7.5;

// Today's date
const TODAY = new Date().toLocaleDateString('en-US', {
  year: 'numeric', month: 'long', day: 'numeric'
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Add the standard left accent bar to every slide except slide 1 */
function addAccentBar(slide) {
  slide.addShape('rect', {
    x: 0, y: 0, w: 0.12, h: H,
    fill: { color: BLUE },
    line:  { color: BLUE, width: 0 },
  });
}

/** Add a standard slide title (left-aligned, below accent area) */
function addSlideTitle(slide, text, opts = {}) {
  slide.addText(text, {
    x: 0.35, y: opts.y !== undefined ? opts.y : 0.28,
    w: W - 0.55, h: 0.65,
    fontSize: opts.fontSize || 30,
    bold: true,
    color: WHITE,
    fontFace: FONT,
    align: 'left',
    valign: 'middle',
  });
  // thin underline accent
  slide.addShape('rect', {
    x: 0.35, y: (opts.y !== undefined ? opts.y : 0.28) + 0.68,
    w: opts.underlineW || 1.4, h: 0.04,
    fill: { color: BLUE },
    line:  { color: BLUE, width: 0 },
  });
}

/** Rounded-corner card / box */
function addCard(slide, x, y, w, h, fillColor, lineColor) {
  slide.addShape('roundRect', {
    x, y, w, h,
    rectRadius: 0.08,
    fill: { color: fillColor || GRAY_DK },
    line: { color: lineColor || BLUE, width: 1.2 },
  });
}

/** Small colored dot */
function addDot(slide, x, y, color) {
  slide.addShape('ellipse', {
    x, y, w: 0.12, h: 0.12,
    fill: { color: color || BLUE },
    line: { color: color || BLUE, width: 0 },
  });
}

// ─── SLIDE 1 — Title ──────────────────────────────────────────────────────────
function slide1(pptx) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };

  // Bottom gradient bar (full width, 1.2 inches tall)
  slide.addShape('rect', {
    x: 0, y: H - 1.2, w: W, h: 1.2,
    fill: { type: 'solid', color: BLUE_33 },
    line: { color: BLUE, width: 0 },
  });
  slide.addShape('rect', {
    x: 0, y: H - 0.12, w: W, h: 0.12,
    fill: { color: BLUE },
    line: { color: BLUE, width: 0 },
  });

  // Left accent bar (decorative, slightly wider on title slide)
  slide.addShape('rect', {
    x: 0, y: 0, w: 0.3, h: H,
    fill: { color: BLUE },
    line: { color: BLUE, width: 0 },
  });
  slide.addShape('rect', {
    x: 0.3, y: 0, w: 0.06, h: H,
    fill: { color: BLUE_66 },
    line: { color: BLUE, width: 0 },
  });

  // Airplane icon (large, watermark-style, right side)
  slide.addText('✈', {
    x: 7.8, y: 1.2, w: 4.5, h: 4.5,
    fontSize: 220,
    color: BLUE_22,
    fontFace: FONT,
    align: 'center',
    valign: 'middle',
  });

  // Main title
  slide.addText('Aivation Dispatch', {
    x: 0.65, y: 1.6, w: 7.8, h: 1.2,
    fontSize: 54,
    bold: true,
    color: WHITE,
    fontFace: FONT,
    align: 'left',
    valign: 'middle',
  });

  // Blue underline accent
  slide.addShape('rect', {
    x: 0.65, y: 2.85, w: 5.8, h: 0.07,
    fill: { color: BLUE },
    line: { color: BLUE, width: 0 },
  });

  // Subtitle
  slide.addText('Part 135 Charter Operations Platform', {
    x: 0.65, y: 3.0, w: 8.5, h: 0.7,
    fontSize: 26,
    bold: false,
    color: GRAY_LT,
    fontFace: FONT,
    align: 'left',
    valign: 'middle',
  });

  // Tag line
  slide.addText('Full-Stack Developer — Interview Presentation', {
    x: 0.65, y: 3.75, w: 8.5, h: 0.5,
    fontSize: 18,
    bold: false,
    color: BLUE,
    fontFace: FONT,
    align: 'left',
    valign: 'middle',
  });

  // Today's date (bottom left)
  slide.addText(TODAY, {
    x: 0.65, y: H - 1.0, w: 4, h: 0.4,
    fontSize: 13,
    color: GRAY_LT,
    fontFace: FONT,
    align: 'left',
    valign: 'middle',
  });

  // Small ✈ label top right
  slide.addText('✈  Aivation Dispatch', {
    x: W - 3.2, y: 0.22, w: 3.0, h: 0.4,
    fontSize: 13,
    color: BLUE,
    fontFace: FONT,
    align: 'right',
    valign: 'middle',
  });
}

// ─── SLIDE 2 — The Problem ────────────────────────────────────────────────────
function slide2(pptx) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };
  addAccentBar(slide);
  addSlideTitle(slide, 'Legacy Dispatch is Broken', { underlineW: 3.6 });

  const problems = [
    {
      icon: '📋',
      title: 'Spreadsheets & Whiteboards',
      desc: 'No real-time visibility into aircraft or crew status',
    },
    {
      icon: '⏱',
      title: 'Manual Duty-Time Tracking',
      desc: 'FAR 135.265 compliance relies on paper logs — high risk',
    },
    {
      icon: '⚠',
      title: 'No Conflict Detection',
      desc: 'Double-bookings happen; no automated availability checks',
    },
    {
      icon: '📞',
      title: 'Phone & Email Trip Intake',
      desc: 'Slow, error-prone, no audit trail or status tracking',
    },
  ];

  const cols  = 2;
  const cardW = 5.9;
  const cardH = 2.0;
  const padX  = 0.35;
  const startX = 0.45;
  const startY = 1.35;
  const gapX  = 0.28;
  const gapY  = 0.28;

  problems.forEach((p, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);

    addCard(slide, x, y, cardW, cardH, GRAY_DK, BLUE_88);

    // Icon
    slide.addText(p.icon, {
      x: x + 0.22, y: y + 0.22, w: 0.55, h: 0.55,
      fontSize: 24,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
    });

    // Title
    slide.addText(p.title, {
      x: x + 0.85, y: y + 0.18, w: cardW - 1.05, h: 0.55,
      fontSize: 16,
      bold: true,
      color: WHITE,
      fontFace: FONT,
      align: 'left',
      valign: 'middle',
    });

    // Thin separator
    slide.addShape('rect', {
      x: x + 0.85, y: y + 0.72, w: cardW - 1.05, h: 0.03,
      fill: { color: BLUE_66 },
      line: { color: BLUE, width: 0 },
    });

    // Description
    slide.addText(p.desc, {
      x: x + 0.22, y: y + 0.82, w: cardW - 0.42, h: 0.9,
      fontSize: 13.5,
      color: GRAY_LT,
      fontFace: FONT,
      align: 'left',
      valign: 'top',
    });
  });

  // Footer note
  slide.addText('The aviation charter industry is still largely running on legacy tools', {
    x: 0.45, y: H - 0.42, w: W - 0.6, h: 0.32,
    fontSize: 11,
    color: BLUE,
    fontFace: FONT,
    align: 'left',
    italic: true,
  });
}

// ─── SLIDE 3 — The Solution ───────────────────────────────────────────────────
function slide3(pptx) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };
  addAccentBar(slide);
  addSlideTitle(slide, 'A Modern Dispatch Platform', { underlineW: 3.8 });

  const features = [
    {
      check: '✅',
      text:  'Trip Request lifecycle — Requested → Quoted → Confirmed → Dispatched → Completed',
      color: GREEN,
    },
    {
      check: '✅',
      text:  'Real-time aircraft availability & automatic conflict detection',
      color: BLUE,
    },
    {
      check: '✅',
      text:  'Crew duty-time bars with FAR 135.265 compliance awareness (14-hour limit)',
      color: AMBER,
    },
    {
      check: '✅',
      text:  'Type-rating matching for crew assignments (CE-525S, BE-300, EMB-505, PC-12)',
      color: PURPLE,
    },
    {
      check: '✅',
      text:  'Two-step flight release with weather & NOTAM checklist before departure',
      color: TEAL,
    },
  ];

  const pillW  = 11.6;
  const pillH  = 0.82;
  const startX = 0.45;
  const startY = 1.35;
  const gap    = 0.2;

  features.forEach((f, i) => {
    const y = startY + i * (pillH + gap);

    // Pill background
    slide.addShape('roundRect', {
      x: startX, y, w: pillW, h: pillH,
      rectRadius: 0.06,
      fill: { color: GRAY_DK },
      line: { color: f.color, width: 1.5 },
    });

    // Left color bar inside pill
    slide.addShape('roundRect', {
      x: startX, y, w: 0.2, h: pillH,
      rectRadius: 0.06,
      fill: { color: f.color },
      line: { color: f.color, width: 0 },
    });

    // Check mark
    slide.addText(f.check, {
      x: startX + 0.3, y, w: 0.55, h: pillH,
      fontSize: 20,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
    });

    // Feature text
    slide.addText(f.text, {
      x: startX + 0.95, y, w: pillW - 1.1, h: pillH,
      fontSize: 14.5,
      color: WHITE,
      fontFace: FONT,
      align: 'left',
      valign: 'middle',
    });
  });
}

// ─── SLIDE 4 — What I Built ───────────────────────────────────────────────────
function slide4(pptx) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };
  addAccentBar(slide);
  addSlideTitle(slide, '5 Working Pages — Live MVP', { underlineW: 3.5 });

  const pages = [
    {
      name: 'Dashboard',
      icon: '📊',
      desc: 'KPI cards: active trips, available aircraft, crew on duty, and revenue this month',
      color: BLUE,
    },
    {
      name: 'Fleet',
      icon: '✈',
      desc: 'Aircraft registry with tail #, type, status (Available / In Flight / Maintenance / AOG)',
      color: TEAL,
    },
    {
      name: 'Crew',
      icon: '👤',
      desc: 'Roster with certifications, type ratings, and real-time duty-time progress bars',
      color: AMBER,
    },
    {
      name: 'Trip Requests',
      icon: '📋',
      desc: 'Full lifecycle workflow from client request through dispatch with status badges',
      color: GREEN,
    },
    {
      name: 'Timeline',
      icon: '📅',
      desc: 'Visual Gantt view of all flights — aircraft rows with colored trip blocks by day',
      color: PURPLE,
    },
  ];

  const cardW  = 2.28;
  const cardH  = 3.6;
  const startX = 0.42;
  const startY = 1.35;
  const gap    = 0.19;

  pages.forEach((p, i) => {
    const x = startX + i * (cardW + gap);

    // Card
    slide.addShape('roundRect', {
      x, y: startY, w: cardW, h: cardH,
      rectRadius: 0.1,
      fill: { color: GRAY_DK },
      line: { color: p.color, width: 1.8 },
    });

    // Top color band
    slide.addShape('roundRect', {
      x, y: startY, w: cardW, h: 0.5,
      rectRadius: 0.1,
      fill: { color: p.color },
      line: { color: p.color, width: 0 },
    });
    // Fill bottom of top band (remove bottom rounding)
    slide.addShape('rect', {
      x, y: startY + 0.28, w: cardW, h: 0.22,
      fill: { color: p.color },
      line: { color: p.color, width: 0 },
    });

    // Icon
    slide.addText(p.icon, {
      x, y: startY + 0.58, w: cardW, h: 0.75,
      fontSize: 32,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
    });

    // Page name
    slide.addText(p.name, {
      x: x + 0.12, y: startY + 1.38, w: cardW - 0.24, h: 0.5,
      fontSize: 16,
      bold: true,
      color: WHITE,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
    });

    // Divider
    slide.addShape('rect', {
      x: x + 0.22, y: startY + 1.9, w: cardW - 0.44, h: 0.03,
      fill: { color: p.color },
      line: { color: p.color, width: 0 },
    });

    // Description
    slide.addText(p.desc, {
      x: x + 0.12, y: startY + 2.02, w: cardW - 0.24, h: 1.42,
      fontSize: 11.5,
      color: GRAY_LT,
      fontFace: FONT,
      align: 'center',
      valign: 'top',
    });
  });
}

// ─── SLIDE 5 — Dispatch Workflow ──────────────────────────────────────────────
function slide5(pptx) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };
  addAccentBar(slide);
  addSlideTitle(slide, 'Core Dispatch Workflow', { underlineW: 3.2 });

  const statuses = [
    { label: 'Requested', color: GRAY_MID },
    { label: 'Quoted',    color: BLUE    },
    { label: 'Confirmed', color: AMBER   },
    { label: 'Dispatched',color: PURPLE  },
    { label: 'In Flight', color: GREEN   },
    { label: 'Completed', color: TEAL    },
  ];

  const boxW   = 1.75;
  const boxH   = 0.78;
  const arrowW = 0.26;
  const totalW = statuses.length * boxW + (statuses.length - 1) * arrowW;
  const startX = (W - totalW) / 2 + 0.1;
  const flowY  = 1.55;

  statuses.forEach((s, i) => {
    const x = startX + i * (boxW + arrowW);

    // Status box
    slide.addShape('roundRect', {
      x, y: flowY, w: boxW, h: boxH,
      rectRadius: 0.07,
      fill: { color: s.color },
      line: { color: WHITE_44, width: 0.8 },
    });

    slide.addText(s.label, {
      x, y: flowY, w: boxW, h: boxH,
      fontSize: 13,
      bold: true,
      color: WHITE,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
    });

    // Arrow (not after last)
    if (i < statuses.length - 1) {
      const ax = x + boxW;
      // Arrow shaft
      slide.addShape('rect', {
        x: ax, y: flowY + boxH / 2 - 0.04, w: arrowW - 0.05, h: 0.08,
        fill: { color: GRAY_LT },
        line: { color: GRAY_LT, width: 0 },
      });
      // Arrow head (triangle via text)
      slide.addText('▶', {
        x: ax + arrowW - 0.28, y: flowY + boxH / 2 - 0.18, w: 0.28, h: 0.36,
        fontSize: 11,
        color: GRAY_LT,
        fontFace: FONT,
        align: 'center',
        valign: 'middle',
      });
    }
  });

  // Step numbers below boxes
  statuses.forEach((s, i) => {
    const x = startX + i * (boxW + arrowW);
    slide.addText(`Step ${i + 1}`, {
      x, y: flowY + boxH + 0.1, w: boxW, h: 0.3,
      fontSize: 10,
      color: GRAYLT_CC,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
    });
  });

  // ── Action callout: Assign Aircraft & Crew ──
  const assignX = startX + 2 * (boxW + arrowW) + boxW * 0.1;
  const assignW = boxW * 2 + arrowW;
  const actionY = flowY + boxH + 0.6;

  slide.addShape('rect', {
    x: assignX + assignW / 2 - 0.02, y: flowY + boxH + 0.42, w: 0.04, h: 0.2,
    fill: { color: AMBER },
    line: { color: AMBER, width: 0 },
  });
  slide.addShape('roundRect', {
    x: assignX, y: actionY, w: assignW, h: 0.65,
    rectRadius: 0.06,
    fill: { color: AMBER_22 },
    line: { color: AMBER, width: 1.2 },
  });
  slide.addText('🛩  Assign Aircraft & Crew', {
    x: assignX, y: actionY, w: assignW, h: 0.65,
    fontSize: 13,
    bold: true,
    color: AMBER,
    fontFace: FONT,
    align: 'center',
    valign: 'middle',
  });

  // ── Action callout: Issue Flight Release ──
  const releaseX = startX + 3 * (boxW + arrowW) + boxW * 0.1;
  const releaseW = boxW * 1 + arrowW * 0;

  slide.addShape('rect', {
    x: releaseX + releaseW / 2 - 0.02, y: flowY + boxH + 0.42, w: 0.04, h: 0.2,
    fill: { color: PURPLE },
    line: { color: PURPLE, width: 0 },
  });
  slide.addShape('roundRect', {
    x: releaseX - 0.3, y: actionY, w: releaseW + 0.6, h: 0.65,
    rectRadius: 0.06,
    fill: { color: PURPLE_22 },
    line: { color: PURPLE, width: 1.2 },
  });
  slide.addText('📄  Issue Flight Release', {
    x: releaseX - 0.3, y: actionY, w: releaseW + 0.6, h: 0.65,
    fontSize: 13,
    bold: true,
    color: PURPLE,
    fontFace: FONT,
    align: 'center',
    valign: 'middle',
  });

  // ── Two-step modal detail box ──
  slide.addShape('roundRect', {
    x: 0.45, y: 4.3, w: W - 0.6, h: 2.55,
    rectRadius: 0.08,
    fill: { color: GRAY_DK },
    line: { color: BLUE_88, width: 1 },
  });

  slide.addText('Two-Step Dispatch Modal', {
    x: 0.65, y: 4.42, w: 5, h: 0.42,
    fontSize: 14,
    bold: true,
    color: BLUE,
    fontFace: FONT,
    align: 'left',
    valign: 'middle',
  });

  const step1Items = [
    'Select available aircraft (conflict-checked)',
    'Assign PIC & SIC (type-rating verified)',
    'Review duty-time compliance',
  ];
  const step2Items = [
    'Weather check (origin & destination)',
    'NOTAM review confirmation',
    'Fuel, alternates, and remarks sign-off',
  ];

  // Step 1 column
  slide.addText('Step 1 — Assign Resources', {
    x: 0.65, y: 4.9, w: 5.5, h: 0.38,
    fontSize: 12.5,
    bold: true,
    color: AMBER,
    fontFace: FONT,
    align: 'left',
    valign: 'middle',
  });
  step1Items.forEach((item, i) => {
    addDot(slide, 0.72, 5.38 + i * 0.38, AMBER);
    slide.addText(item, {
      x: 0.96, y: 5.28 + i * 0.38, w: 5.2, h: 0.36,
      fontSize: 12,
      color: GRAY_LT,
      fontFace: FONT,
      align: 'left',
      valign: 'middle',
    });
  });

  // Vertical divider
  slide.addShape('rect', {
    x: W / 2 + 0.1, y: 4.85, w: 0.03, h: 1.8,
    fill: { color: BLUE_55 },
    line: { color: BLUE, width: 0 },
  });

  // Step 2 column
  slide.addText('Step 2 — Flight Release Checklist', {
    x: W / 2 + 0.28, y: 4.9, w: 5.8, h: 0.38,
    fontSize: 12.5,
    bold: true,
    color: PURPLE,
    fontFace: FONT,
    align: 'left',
    valign: 'middle',
  });
  step2Items.forEach((item, i) => {
    addDot(slide, W / 2 + 0.35, 5.38 + i * 0.38, PURPLE);
    slide.addText(item, {
      x: W / 2 + 0.59, y: 5.28 + i * 0.38, w: 5.5, h: 0.36,
      fontSize: 12,
      color: GRAY_LT,
      fontFace: FONT,
      align: 'left',
      valign: 'middle',
    });
  });
}

// ─── SLIDE 6 — Tech Stack ─────────────────────────────────────────────────────
function slide6(pptx) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };
  addAccentBar(slide);
  addSlideTitle(slide, 'Technical Architecture', { underlineW: 3.0 });

  const columns = [
    {
      title: 'Frontend',
      icon:  '🖥',
      color: BLUE,
      items: [
        { name: 'React 18',       detail: 'Component-based UI, hooks' },
        { name: 'Vite',           detail: 'Fast dev server + HMR' },
        { name: 'Tailwind CSS',   detail: 'Utility-first styling' },
        { name: 'React Router v6',detail: 'Client-side routing' },
      ],
    },
    {
      title: 'Backend',
      icon:  '⚙',
      color: AMBER,
      items: [
        { name: 'Node.js',        detail: 'JavaScript runtime' },
        { name: 'Express 4',      detail: 'REST API framework' },
        { name: 'JSON file store',detail: 'Zero-config persistence' },
        { name: 'SQLite-ready',   detail: 'Easy DB migration path' },
      ],
    },
    {
      title: 'Infrastructure',
      icon:  '🔧',
      color: GREEN,
      items: [
        { name: 'Vite Proxy',     detail: '/api → localhost:3001' },
        { name: 'CORS config',    detail: 'Controlled origin access' },
        { name: 'Zero setup',     detail: 'npm install + node server' },
        { name: 'Port isolation', detail: 'UI :5174 / API :3001' },
      ],
    },
  ];

  const colW   = 3.9;
  const colH   = 5.05;
  const startX = 0.45;
  const startY = 1.28;
  const gap    = 0.34;

  columns.forEach((col, i) => {
    const x = startX + i * (colW + gap);

    // Column card
    slide.addShape('roundRect', {
      x, y: startY, w: colW, h: colH,
      rectRadius: 0.1,
      fill: { color: GRAY_DK },
      line: { color: col.color, width: 1.8 },
    });

    // Header band
    slide.addShape('roundRect', {
      x, y: startY, w: colW, h: 0.75,
      rectRadius: 0.1,
      fill: { color: col.color },
      line: { color: col.color, width: 0 },
    });
    slide.addShape('rect', {
      x, y: startY + 0.48, w: colW, h: 0.27,
      fill: { color: col.color },
      line: { color: col.color, width: 0 },
    });

    // Header text
    slide.addText(`${col.icon}  ${col.title}`, {
      x: x + 0.12, y: startY, w: colW - 0.24, h: 0.75,
      fontSize: 17,
      bold: true,
      color: WHITE,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
    });

    // Items
    col.items.forEach((item, j) => {
      const iy = startY + 0.9 + j * 1.0;

      // Item background
      slide.addShape('roundRect', {
        x: x + 0.18, y: iy, w: colW - 0.36, h: 0.82,
        rectRadius: 0.06,
        fill: { color: BG },
        line: { color: col.color, width: 0.8 },
      });

      // Left micro-accent
      slide.addShape('rect', {
        x: x + 0.18, y: iy, w: 0.08, h: 0.82,
        fill: { color: col.color },
        line: { color: col.color, width: 0 },
      });

      slide.addText(item.name, {
        x: x + 0.36, y: iy + 0.04, w: colW - 0.56, h: 0.38,
        fontSize: 13.5,
        bold: true,
        color: WHITE,
        fontFace: FONT,
        align: 'left',
        valign: 'middle',
      });
      slide.addText(item.detail, {
        x: x + 0.36, y: iy + 0.42, w: colW - 0.56, h: 0.34,
        fontSize: 11.5,
        color: GRAY_LT,
        fontFace: FONT,
        align: 'left',
        valign: 'middle',
      });
    });
  });
}

// ─── SLIDE 7 — Aviation Domain Knowledge ─────────────────────────────────────
function slide7(pptx) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };
  addAccentBar(slide);
  addSlideTitle(slide, 'Aviation Domain Expertise', { underlineW: 3.6 });

  const items = [
    {
      icon:  '⏱',
      title: 'FAR Part 135.265 Duty Limits',
      desc:  '14-hour max duty day tracked per crew member with visual progress bars',
      color: AMBER,
    },
    {
      icon:  '✈',
      title: 'Type Rating Matching',
      desc:  'CE-525S, BE-300, EMB-505, PC-12 — crew only assigned to rated aircraft',
      color: BLUE,
    },
    {
      icon:  '🗺',
      title: 'ICAO Airport Codes',
      desc:  'KTEB, KMIA, KASE, KBUR and more — realistic routing data throughout',
      color: TEAL,
    },
    {
      icon:  '📄',
      title: 'Flight Release Workflow',
      desc:  'Two-step modal: weather check + NOTAM review before dispatch authorization',
      color: PURPLE,
    },
    {
      icon:  '🔧',
      title: 'Aircraft Status Lifecycle',
      desc:  'Available → In Flight → Maintenance → AOG — real ops status model',
      color: GREEN,
    },
    {
      icon:  '🗂',
      title: 'Charter Trip Types',
      desc:  'One-way, round-trip, multi-leg charters with pax count and special notes',
      color: BLUE,
    },
  ];

  const cardW  = 5.85;
  const cardH  = 1.55;
  const startX = 0.42;
  const startY = 1.35;
  const gapX   = 0.3;
  const gapY   = 0.22;
  const cols   = 2;

  items.forEach((item, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x   = startX + col * (cardW + gapX);
    const y   = startY + row * (cardH + gapY);

    slide.addShape('roundRect', {
      x, y, w: cardW, h: cardH,
      rectRadius: 0.07,
      fill: { color: GRAY_DK },
      line: { color: item.color, width: 1.5 },
    });

    // Left accent bar
    slide.addShape('roundRect', {
      x, y, w: 0.18, h: cardH,
      rectRadius: 0.07,
      fill: { color: item.color },
      line: { color: item.color, width: 0 },
    });

    // Icon circle (use the card background to simulate a tinted circle)
    slide.addShape('ellipse', {
      x: x + 0.28, y: y + cardH / 2 - 0.3, w: 0.6, h: 0.6,
      fill: { color: GRAY_MID },
      line: { color: item.color, width: 0.8 },
    });
    slide.addText(item.icon, {
      x: x + 0.28, y: y + cardH / 2 - 0.3, w: 0.6, h: 0.6,
      fontSize: 18,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
    });

    // Title
    slide.addText(item.title, {
      x: x + 1.04, y: y + 0.14, w: cardW - 1.2, h: 0.44,
      fontSize: 14,
      bold: true,
      color: WHITE,
      fontFace: FONT,
      align: 'left',
      valign: 'middle',
    });

    // Description
    slide.addText(item.desc, {
      x: x + 1.04, y: y + 0.6, w: cardW - 1.2, h: 0.78,
      fontSize: 12,
      color: GRAY_LT,
      fontFace: FONT,
      align: 'left',
      valign: 'top',
    });
  });
}

// ─── SLIDE 8 — Integration Roadmap ───────────────────────────────────────────
function slide8(pptx) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };
  addAccentBar(slide);
  addSlideTitle(slide, 'Planned Integrations', { underlineW: 2.8 });

  const boxes = [
    {
      title: 'Aviation Data',
      icon:  '🌤',
      color: BLUE,
      items: [
        'ForeFlight weather API',
        'FAA NOTAM API (real-time)',
        'Jeppesen charts / plates',
        'METAR / TAF automation',
      ],
    },
    {
      title: 'Operations',
      icon:  '⚙',
      color: AMBER,
      items: [
        'CAMP maintenance tracking',
        'Avinode charter marketplace',
        'FL3XX trip sync',
        'Aircraft logbook integration',
      ],
    },
    {
      title: 'Business',
      icon:  '💼',
      color: GREEN,
      items: [
        'Payment & invoicing (Stripe)',
        'CRM integration (Salesforce)',
        'Document storage (S3)',
        'E-signature for releases',
      ],
    },
  ];

  const boxW   = 3.9;
  const boxH   = 5.1;
  const startX = 0.45;
  const startY = 1.28;
  const gap    = 0.34;

  boxes.forEach((box, i) => {
    const x = startX + i * (boxW + gap);

    slide.addShape('roundRect', {
      x, y: startY, w: boxW, h: boxH,
      rectRadius: 0.1,
      fill: { color: GRAY_DK },
      line: { color: box.color, width: 1.8 },
    });

    // Top band
    slide.addShape('roundRect', {
      x, y: startY, w: boxW, h: 0.88,
      rectRadius: 0.1,
      fill: { color: box.color },
      line: { color: box.color, width: 0 },
    });
    slide.addShape('rect', {
      x, y: startY + 0.55, w: boxW, h: 0.33,
      fill: { color: box.color },
      line: { color: box.color, width: 0 },
    });

    // Header
    slide.addText(`${box.icon}  ${box.title}`, {
      x: x + 0.12, y: startY, w: boxW - 0.24, h: 0.88,
      fontSize: 18,
      bold: true,
      color: WHITE,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
    });

    // Items
    box.items.forEach((item, j) => {
      const iy = startY + 1.06 + j * 0.95;

      slide.addShape('roundRect', {
        x: x + 0.2, y: iy, w: boxW - 0.4, h: 0.78,
        rectRadius: 0.06,
        fill: { color: BG },
        line: { color: box.color, width: 0.8 },
      });

      addDot(slide, x + 0.35, iy + 0.33, box.color);

      slide.addText(item, {
        x: x + 0.55, y: iy, w: boxW - 0.78, h: 0.78,
        fontSize: 12.5,
        color: GRAY_LT,
        fontFace: FONT,
        align: 'left',
        valign: 'middle',
      });
    });
  });

  // Future badge
  slide.addShape('roundRect', {
    x: W - 2.7, y: 0.3, w: 2.4, h: 0.46,
    rectRadius: 0.06,
    fill: { color: BLUE_33 },
    line: { color: BLUE, width: 1 },
  });
  slide.addText('Roadmap — Phase 2', {
    x: W - 2.7, y: 0.3, w: 2.4, h: 0.46,
    fontSize: 11,
    color: BLUE,
    fontFace: FONT,
    align: 'center',
    valign: 'middle',
    bold: true,
  });
}

// ─── SLIDE 9 — Experience Match ───────────────────────────────────────────────
function slide9(pptx) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };
  addAccentBar(slide);
  addSlideTitle(slide, 'Why I\'m the Right Fit', { underlineW: 3.0 });

  // Table header
  const tableX = 0.45;
  const tableY = 1.32;
  const colW1  = 4.4;
  const colW2  = 7.5;
  const rowH   = 0.72;

  // Header row
  slide.addShape('roundRect', {
    x: tableX, y: tableY, w: colW1, h: rowH,
    rectRadius: 0.06,
    fill: { color: BLUE },
    line: { color: BLUE, width: 0 },
  });
  slide.addShape('roundRect', {
    x: tableX + colW1 + 0.08, y: tableY, w: colW2, h: rowH,
    rectRadius: 0.06,
    fill: { color: BLUE },
    line: { color: BLUE, width: 0 },
  });
  slide.addText('Job Requirement', {
    x: tableX + 0.18, y: tableY, w: colW1 - 0.24, h: rowH,
    fontSize: 14,
    bold: true,
    color: WHITE,
    fontFace: FONT,
    align: 'left',
    valign: 'middle',
  });
  slide.addText('My Experience', {
    x: tableX + colW1 + 0.26, y: tableY, w: colW2 - 0.24, h: rowH,
    fontSize: 14,
    bold: true,
    color: WHITE,
    fontFace: FONT,
    align: 'left',
    valign: 'middle',
  });

  const rows = [
    {
      req:  'React / Vue frontend development',
      exp:  'React 18 + Vite + Tailwind CSS — built entire SPA from scratch',
      color: BLUE,
    },
    {
      req:  'Node.js / Python backend',
      exp:  'Node.js + Express 4 REST API with CRUD routes and middleware',
      color: AMBER,
    },
    {
      req:  'Aviation domain knowledge',
      exp:  'Part 135 workflows, FAR 135.265 duty limits, flight release built from scratch',
      color: GREEN,
    },
    {
      req:  'API integration & design',
      exp:  'REST API design, Vite proxy config, extensible route architecture',
      color: PURPLE,
    },
    {
      req:  'Cloud infrastructure (AWS/GCP)',
      exp:  'Containerization-ready, environment config, CI/CD pipeline experience',
      color: TEAL,
    },
  ];

  rows.forEach((row, i) => {
    const y = tableY + rowH + 0.06 + i * (rowH + 0.06);
    const bg = i % 2 === 0 ? GRAY_DK : BG;

    slide.addShape('roundRect', {
      x: tableX, y, w: colW1, h: rowH,
      rectRadius: 0.05,
      fill: { color: bg },
      line: { color: row.color, width: 0.8 },
    });

    // Left micro bar
    slide.addShape('rect', {
      x: tableX, y, w: 0.1, h: rowH,
      fill: { color: row.color },
      line: { color: row.color, width: 0 },
    });

    slide.addText(row.req, {
      x: tableX + 0.2, y, w: colW1 - 0.26, h: rowH,
      fontSize: 12.5,
      color: GRAY_LT,
      fontFace: FONT,
      align: 'left',
      valign: 'middle',
    });

    slide.addShape('roundRect', {
      x: tableX + colW1 + 0.08, y, w: colW2, h: rowH,
      rectRadius: 0.05,
      fill: { color: bg },
      line: { color: row.color, width: 0.8 },
    });

    slide.addText('✔', {
      x: tableX + colW1 + 0.18, y, w: 0.35, h: rowH,
      fontSize: 14,
      bold: true,
      color: row.color,
      fontFace: FONT,
      align: 'center',
      valign: 'middle',
    });

    slide.addText(row.exp, {
      x: tableX + colW1 + 0.6, y, w: colW2 - 0.72, h: rowH,
      fontSize: 12.5,
      color: WHITE,
      fontFace: FONT,
      align: 'left',
      valign: 'middle',
    });
  });
}

// ─── SLIDE 10 — Q&A ───────────────────────────────────────────────────────────
function slide10(pptx) {
  const slide = pptx.addSlide();
  slide.background = { color: BG };

  // Left accent bar
  slide.addShape('rect', {
    x: 0, y: 0, w: 0.12, h: H,
    fill: { color: BLUE },
    line: { color: BLUE, width: 0 },
  });

  // Bottom bar
  slide.addShape('rect', {
    x: 0, y: H - 0.12, w: W, h: 0.12,
    fill: { color: BLUE },
    line: { color: BLUE, width: 0 },
  });

  // Large watermark airplane
  slide.addText('✈', {
    x: 2.5, y: 0.8, w: 8.0, h: 6.0,
    fontSize: 320,
    color: BLUE_18,
    fontFace: FONT,
    align: 'center',
    valign: 'middle',
  });

  // Main title
  slide.addText("Let's Build Something Great", {
    x: 0.45, y: 1.55, w: W - 0.6, h: 1.1,
    fontSize: 44,
    bold: true,
    color: WHITE,
    fontFace: FONT,
    align: 'center',
    valign: 'middle',
  });

  // Blue underline
  slide.addShape('rect', {
    x: W / 2 - 2.8, y: 2.7, w: 5.6, h: 0.07,
    fill: { color: BLUE },
    line: { color: BLUE, width: 0 },
  });

  // Subtitle
  slide.addText('Questions & Live Demo', {
    x: 0.45, y: 2.9, w: W - 0.6, h: 0.65,
    fontSize: 24,
    color: GRAY_LT,
    fontFace: FONT,
    align: 'center',
    valign: 'middle',
  });

  // Demo URL box
  slide.addShape('roundRect', {
    x: W / 2 - 2.2, y: 3.75, w: 4.4, h: 0.7,
    rectRadius: 0.08,
    fill: { color: BLUE_22 },
    line: { color: BLUE, width: 1.5 },
  });
  slide.addText('http://localhost:5174', {
    x: W / 2 - 2.2, y: 3.75, w: 4.4, h: 0.7,
    fontSize: 18,
    bold: true,
    color: BLUE,
    fontFace: 'Courier New',
    align: 'center',
    valign: 'middle',
  });
  slide.addText('Live Demo URL', {
    x: W / 2 - 2.2, y: 4.5, w: 4.4, h: 0.3,
    fontSize: 11,
    color: GRAY_LT,
    fontFace: FONT,
    align: 'center',
    valign: 'middle',
  });

  // Contact placeholder
  slide.addShape('roundRect', {
    x: W / 2 - 2.8, y: 5.1, w: 5.6, h: 0.72,
    rectRadius: 0.08,
    fill: { color: GRAY_DK },
    line: { color: GRAY_MID, width: 1 },
  });
  slide.addText('[Your Name]  ·  [your@email.com]  ·  [linkedin.com/in/yourprofile]', {
    x: W / 2 - 2.8, y: 5.1, w: 5.6, h: 0.72,
    fontSize: 12.5,
    color: GRAY_LT,
    fontFace: FONT,
    align: 'center',
    valign: 'middle',
  });

  // Branding tag
  slide.addText('Aivation Dispatch  ·  Part 135 Charter Operations Platform', {
    x: 0.35, y: H - 0.5, w: W - 0.6, h: 0.32,
    fontSize: 11,
    color: BLUE,
    fontFace: FONT,
    align: 'center',
    valign: 'middle',
    italic: true,
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const pptx = new PptxGenJS();

  pptx.layout  = 'LAYOUT_WIDE';
  pptx.title   = 'Aivation Dispatch — Interview Presentation';
  pptx.subject = 'Part 135 Charter Operations Platform';
  pptx.author  = 'Aivation Dispatch Developer';

  console.log('Building slides...');

  slide1(pptx);  console.log('  ✔ Slide 1 — Title');
  slide2(pptx);  console.log('  ✔ Slide 2 — The Problem');
  slide3(pptx);  console.log('  ✔ Slide 3 — The Solution');
  slide4(pptx);  console.log('  ✔ Slide 4 — What I Built');
  slide5(pptx);  console.log('  ✔ Slide 5 — Dispatch Workflow');
  slide6(pptx);  console.log('  ✔ Slide 6 — Tech Stack');
  slide7(pptx);  console.log('  ✔ Slide 7 — Aviation Domain Knowledge');
  slide8(pptx);  console.log('  ✔ Slide 8 — Integration Roadmap');
  slide9(pptx);  console.log('  ✔ Slide 9 — Experience Match');
  slide10(pptx); console.log('  ✔ Slide 10 — Q&A');

  const outPath = 'Aivation-Dispatch-Interview.pptx';
  await pptx.writeFile({ fileName: outPath });
  console.log(`\nSaved: ${outPath}`);
  console.log('Open in PowerPoint or Google Slides to review.');
}

main().catch(err => {
  console.error('Error generating presentation:', err);
  process.exit(1);
});
