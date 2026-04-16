# Aivation Dispatch — Developer Documentation

> Part 135 Charter Dispatch & Scheduling MVP  
> Full-Stack: React + Vite + Node.js + Express

---

## Table of Contents

1. [Quick Start](#1-quick-start)
2. [Project Structure](#2-project-structure)
3. [Features & Demo Walkthrough](#3-features--demo-walkthrough)
4. [API Reference](#4-api-reference)
5. [Data Model](#5-data-model)
6. [Tech Stack & Decisions](#6-tech-stack--decisions)
7. [Aviation Domain Concepts](#7-aviation-domain-concepts)
8. [Interview Q&A Prep](#8-interview-qa-prep)
9. [Roadmap / What Comes Next](#9-roadmap--what-comes-next)

---

## 1. Quick Start

### Prerequisites
- Node.js v18+ (tested on v22.15.1)
- No database install required — data persists to `backend/data.json`

### Run the Backend API
```bash
cd backend
node server.js
# → http://localhost:3001
```

### Run the Frontend UI
```bash
cd frontend
npm run dev
# → http://127.0.0.1:5173
```
> **Important on Windows:** Use `http://127.0.0.1:5173` not `localhost:5173`

### Verify both are running
```bash
curl http://localhost:3001/api/health
# → {"status":"ok","timestamp":"..."}
```

### Reset demo data
Delete `backend/data.json` and restart the backend. Seed data is re-generated automatically.

---

## 2. Project Structure

```
Aivation Test/
├── backend/
│   ├── server.js          # Express app entry point (port 3001)
│   ├── db.js              # JSON file datastore + seed data
│   ├── data.json          # Auto-generated on first run (gitignore this)
│   └── routes/
│       ├── trips.js       # Trip CRUD + status transitions
│       ├── aircraft.js    # Fleet management
│       ├── crew.js        # Crew roster + duty time
│       └── dispatch.js    # Assignment, availability, flight release
├── frontend/
│   ├── vite.config.js     # Vite config — proxies /api → localhost:3001
│   └── src/
│       ├── api.js         # All fetch calls in one place
│       ├── App.jsx        # Router setup
│       ├── pages/
│       │   ├── Dashboard.jsx   # KPIs + today's schedule
│       │   ├── Trips.jsx       # Trip list + dispatch trigger
│       │   ├── Fleet.jsx       # Aircraft cards + status
│       │   ├── Crew.jsx        # Roster + duty time bars
│       │   └── Timeline.jsx    # Gantt chart (12h/24h/48h)
│       └── components/
│           ├── Navbar.jsx          # Left sidebar navigation
│           ├── StatusBadge.jsx     # Colored status pills
│           ├── DispatchModal.jsx   # Assign crew/aircraft + release
│           └── NewTripModal.jsx    # New trip intake form
├── generate-ppt.js                 # Generates interview PPTX
└── Aivation-Dispatch-Interview.pptx
```

---

## 3. Features & Demo Walkthrough

### Demo Script (10 minutes)

#### Step 1 — Dashboard (1 min)
- Point out the **4 KPI cards**: Active Trips, Needs Action, Aircraft Ready, Crew Available
- Scroll down to **Today's Schedule** — trips departing today with live status badges
- Scroll to **Fleet Status** and **Crew Status** panels — quick health check view

#### Step 2 — Trip Requests (3 min)
- Show the **filter tabs** at the top (All / Requested / Quoted / Confirmed / In Flight…)
- Click on any trip row to **expand** it — shows client info, route, assignment details
- Click **"+ New Request"** — fill in a quick demo trip:
  - Client: `Demo Client`
  - Departure: `KTEB` → Arrival: `KLAX`
  - Set a departure time 2 hours from now
  - Passengers: 4
  - Submit → appears instantly as "Requested"
- Expand the new trip → click **"Mark Quoted"** → **"Confirm Trip"**
- Now the **"Dispatch Flight"** blue button appears → click it

#### Step 3 — Dispatch Modal (2 min)
- **Step 1 of 2**: System shows only **available aircraft** with enough seats + no scheduling conflict
- Aircraft dropdown filters by seat count (`pax_count`)
- Captain dropdown shows only pilots with the correct **type rating** for the selected aircraft
- Fill in Fuel Plan: `KTEB-KLAX IFR FL390` and Alternate: `KBUR`
- Click **"Assign & Continue →"**
- **Step 2 of 2**: Flight release checklist — tick both boxes (weather + NOTAM)
- Click **"Issue Flight Release"** → trip is now Dispatched + Released

#### Step 4 — Fleet (1 min)
- Show the 5 aircraft cards with **status-colored top border**
- Point out the maintenance countdown badge (amber when ≤30 days)
- Click **"Change Status"** on one aircraft → show inline status picker

#### Step 5 — Crew (1 min)
- Show the **duty time progress bars** — green/amber/red based on FAR 135 limits
- Point out **Capt. Lisa Park** — orange "Rest Required" badge, bar past max
- Show type ratings badges (CE-525S, BE-300, EMB-505, etc.)
- Click **"Edit"** on a crew member → change status inline

#### Step 6 — Timeline (2 min)
- Switch between **12h / 24h / 48h** window buttons
- Hover over any **trip block** to see the tooltip (client, route, pax, status)
- Point out the **red "now" line** showing current time
- Explain: each row = one aircraft, blocks = trip assignments, color = status

---

## 4. API Reference

Base URL: `http://localhost:3001/api`

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server status check |

### Trips
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/trips` | List all trips (joined with assignment) |
| GET | `/trips?status=confirmed,dispatched` | Filter by status (comma-separated) |
| GET | `/trips/:id` | Get single trip with full assignment detail |
| POST | `/trips` | Create new trip (auto-generates request number) |
| PATCH | `/trips/:id` | Update trip fields or advance status |
| DELETE | `/trips/:id` | Delete trip |

**Trip status values:** `requested → quoted → confirmed → dispatched → in_flight → completed / cancelled`

### Aircraft
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/aircraft` | List fleet |
| POST | `/aircraft` | Add aircraft |
| PATCH | `/aircraft/:id` | Update (commonly: change `status`) |
| DELETE | `/aircraft/:id` | Remove |

**Aircraft status values:** `available / in_flight / maintenance / aog`

### Crew
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/crew` | List all crew |
| POST | `/crew` | Add crew member |
| PATCH | `/crew/:id` | Update (commonly: change `status` or `duty_hours`) |
| DELETE | `/crew/:id` | Remove |

**Crew status values:** `available / on_duty / rest_required / sick / vacation`

### Dispatch
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dispatch/availability?departure=ISO&return=ISO&pax=N` | Available aircraft + crew for time window |
| GET | `/dispatch/:tripId` | Get assignment for a trip |
| POST | `/dispatch` | Create assignment (also sets trip → `dispatched`) |
| PATCH | `/dispatch/:id` | Update checklist (weather_checked, notam_checked) |
| POST | `/dispatch/:id/release` | Issue flight release (requires both checks = true) |

### Example: Create a Trip
```bash
curl -X POST http://localhost:3001/api/trips \
  -H "Content-Type: application/json" \
  -d '{
    "client_name": "Test Corp",
    "departure_airport": "KTEB",
    "arrival_airport": "KMIA",
    "departure_time": "2026-04-16T10:00",
    "pax_count": 4,
    "trip_type": "round_trip",
    "return_time": "2026-04-16T18:00"
  }'
```

### Example: Dispatch a Trip
```bash
# 1. Assign aircraft + crew
curl -X POST http://localhost:3001/api/dispatch \
  -H "Content-Type: application/json" \
  -d '{"trip_id": 1, "aircraft_id": 1, "captain_id": 1, "fuel_plan": "KTEB-KMIA IFR FL350"}'

# 2. Issue release (after checking weather + NOTAMs)
curl -X PATCH http://localhost:3001/api/dispatch/1 \
  -H "Content-Type: application/json" \
  -d '{"weather_checked": 1, "notam_checked": 1}'

curl -X POST http://localhost:3001/api/dispatch/1/release \
  -H "Content-Type: application/json" \
  -d '{"released_by": "J. Morrison"}'
```

---

## 5. Data Model

### Aircraft
| Field | Type | Notes |
|-------|------|-------|
| id | integer | Auto-increment |
| tail_number | string | e.g. `N135CJ` |
| make_model | string | e.g. `Cessna Citation CJ3+` |
| type_code | string | e.g. `CE-525S` — used for crew type rating matching |
| seats | integer | Max passenger capacity |
| range_nm | integer | Range in nautical miles |
| status | string | `available / in_flight / maintenance / aog` |
| base_airport | string | ICAO home base |
| next_maint_date | string | ISO date |

### Crew
| Field | Type | Notes |
|-------|------|-------|
| id | integer | Auto-increment |
| name | string | Full name + title |
| role | string | `captain / first_officer / both` |
| certificate | string | `ATP / CPL` |
| cert_number | string | FAA certificate number |
| type_ratings | array | e.g. `["CE-525S","BE-300"]` |
| status | string | `available / on_duty / rest_required / sick / vacation` |
| duty_hours | float | Current duty period hours |
| max_duty_hrs | float | FAR limit (default 14h) |

### Trips
| Field | Type | Notes |
|-------|------|-------|
| id | integer | Auto-increment |
| request_number | string | Auto: `REQ-2026-001` |
| client_name | string | Company or individual |
| departure_airport | string | ICAO 4-letter code |
| arrival_airport | string | ICAO 4-letter code |
| departure_time | string | ISO datetime |
| return_time | string | ISO datetime or null |
| pax_count | integer | Number of passengers |
| cargo_lbs | integer | Cargo weight |
| trip_type | string | `one_way / round_trip / multi_leg` |
| status | string | See lifecycle above |

### Assignments
| Field | Type | Notes |
|-------|------|-------|
| trip_id | integer | FK → trips |
| aircraft_id | integer | FK → aircraft |
| captain_id | integer | FK → crew |
| fo_id | integer | FK → crew (nullable) |
| fuel_plan | string | e.g. `KTEB-KMIA IFR FL350` |
| alternate_airport | string | ICAO code |
| weather_checked | boolean | Release checklist item |
| notam_checked | boolean | Release checklist item |
| release_status | string | `pending / released / denied` |
| released_by | string | Dispatcher name |

---

## 6. Tech Stack & Decisions

### Why React + Vite?
- Vite gives near-instant HMR (Hot Module Replacement) — fast development
- React's component model maps naturally to dispatch UI widgets (cards, modals, badges)
- Vite's built-in proxy eliminates CORS issues during development — `/api` calls are forwarded to Express

### Why Express (not Fastify/Hono)?
- Widely known, easy to demo and explain
- Minimal setup — 3 dependencies total (`express`, `cors`, plus nothing else)
- Routes are clean and readable for any developer walking the code

### Why JSON file store (not SQLite/PostgreSQL)?
- **Zero setup** — no database server, no compilation (better-sqlite3 requires Visual Studio on Windows)
- Data persists across restarts via `data.json`
- The `db.js` interface (`db.all`, `db.find`, `db.insert`, `db.update`, `db.remove`) is designed to be swapped for a real DB driver with minimal changes — same method signatures as a typical ORM
- For production: drop in `@databases/pg` or Prisma, update `db.js` only

### Why Tailwind CSS?
- Rapid iteration — no context-switching between CSS files
- Consistent design tokens (spacing, color palette, typography)
- Custom components defined in `@layer components` (`.card`, `.btn-primary`, `.input`) for reuse

### Frontend state management
- Plain `useState` + `useEffect` with `useCallback` for load functions
- No Redux/Zustand needed — data is fetched fresh on each page visit
- Production next step: React Query or SWR for caching + optimistic updates

---

## 7. Aviation Domain Concepts

### FAR Part 135 — What it means
- **Part 135** = On-demand air charter and commuter operations (not scheduled airlines)
- Operators must hold an **Air Carrier Certificate** and **Operations Specifications**
- Examples: Private jet charters, air ambulance, on-demand cargo

### Crew Duty Time (FAR 135.265)
- Flight crew may not be assigned if on duty **14+ hours** in a 24-hour period
- After a duty period, crew requires a **9-hour rest** minimum
- In the app: duty time bar turns red at 90%+ and status becomes `rest_required` at 14h+

### Type Ratings
- Pilots must hold a specific **type rating** for aircraft above 12,500 lbs MTOW or jets
- E.g., a Citation CJ3+ (`CE-525S`) requires the CE-525 type rating
- The dispatch modal **filters crew** to only show pilots with the matching type rating

### Flight Release (FAR 135.63)
- Before every Part 135 flight, a **flight release** must be signed by both the PIC and dispatcher
- Release confirms: weather reviewed, NOTAMs checked, aircraft airworthy, crew legal
- In the app: the two-step dispatch modal handles this — checklist gates the release button

### ICAO Airport Codes (4-letter)
| Code | Airport |
|------|---------|
| KTEB | Teterboro, NJ (NYC metro private aviation hub) |
| KPBI | Palm Beach International, FL |
| KBOS | Boston Logan, MA |
| KASE | Aspen/Pitkin County, CO (popular ski destination) |
| KSFO | San Francisco International |
| KORD | Chicago O'Hare |
| KDCA | Ronald Reagan Washington National |
| KMIA | Miami International |

### Aircraft in the Demo
| Tail | Type | Seats | Range | Notes |
|------|------|-------|-------|-------|
| N135CJ | Citation CJ3+ | 7 | 1,800 nm | Light jet, East Coast missions |
| N350KA | King Air 350 | 9 | 1,800 nm | Turboprop, short runway capable |
| N300EM | Phenom 300E | 8 | 2,010 nm | Mid-light jet, popular charter |
| N12PC | PC-12 NGX | 9 | 1,803 nm | Single-engine turboprop, versatile |
| N550XL | Citation XLS+ | 8 | 1,900 nm | Mid-size jet, FANS/CPDLC equipped |

---

## 8. Interview Q&A Prep

**Q: Why did you choose this stack?**
> React and Node.js are mentioned in the job posting as preferred. I chose Vite over CRA for its speed, and Tailwind for rapid UI iteration. The backend is intentionally minimal — Express with a file-based store so anyone can clone and run it in under 2 minutes with no database setup.

**Q: How would you scale this for production?**
> Replace `db.js` with PostgreSQL (Prisma or Knex) — the interface is already abstracted. Add authentication (Auth0 or JWT). Move to a cloud provider (AWS ECS or GCP Cloud Run). Add WebSocket or SSE for real-time status updates. The Vite proxy would be replaced by a proper reverse proxy (nginx or CloudFront).

**Q: How does the conflict detection work?**
> When the dispatch modal opens, it calls `GET /api/dispatch/availability?departure=X&return=Y&pax=N`. The backend filters aircraft to those with `status = 'available'` AND not already assigned to an overlapping active trip. Same logic for crew. This prevents double-booking at the data layer, not just the UI.

**Q: What FAR Part 135 regulations did you implement?**
> Duty time tracking aligned with FAR 135.265 (14h duty limit). Flight release workflow per FAR 135.63 (weather + NOTAM checklist before dispatch). Type rating matching per FAR 61.31 (crew must hold the rating for the aircraft). These aren't just UI features — the dispatch API enforces that the release cannot be issued until both checklist items are checked.

**Q: How would you integrate with FL3XX or Avinode?**
> Both have REST APIs. FL3XX would sync flight schedules and crew records bidirectionally — I'd build an adapter that maps their data model to ours and runs on a schedule (cron) or via webhook. Avinode marketplace integration would pull quote requests into our `trips` table as `status: 'requested'` automatically.

**Q: How would you add authentication?**
> JWT-based auth with roles: Dispatcher, Pilot, Operations Manager. Add an `auth` middleware in Express that validates the token on every route. The frontend stores the token in memory (not localStorage) and attaches it as a Bearer header in `api.js`. Roles control which actions are available — e.g. only Dispatchers can issue flight releases.

**Q: What would you add first if given more time?**
> Real-time updates via WebSocket so all dispatchers see changes instantly. Weather API integration (ForeFlight or AviationWeather.gov) to auto-populate the weather briefing. And email/SMS notifications to crew when they're assigned to a trip.

**Q: Walk me through a trip from intake to departure.**
> 1. Client calls — dispatcher opens New Trip modal, fills in route/time/pax → status: `Requested`
> 2. Dispatcher reviews and sends quote → status: `Quoted`
> 3. Client confirms → status: `Confirmed`
> 4. Dispatcher opens Dispatch modal — selects an available aircraft with enough seats, assigns a captain with the right type rating, adds fuel plan — status: `Dispatched`
> 5. Dispatcher checks weather + NOTAMs, issues flight release — release_status: `Released`
> 6. Crew acknowledges, aircraft departs → status: `In Flight`
> 7. Aircraft lands → status: `Completed`

---

## 9. Roadmap / What Comes Next

### Phase 2 — Production Foundation
- [ ] PostgreSQL database (replace JSON store)
- [ ] JWT authentication with role-based access (Dispatcher / Pilot / Admin)
- [ ] HTTPS + environment variables (dotenv)
- [ ] Docker compose for one-command local setup
- [ ] Unit + integration tests (Vitest + Supertest)

### Phase 3 — Aviation Integrations
- [ ] **ForeFlight API** — automated weather briefings pulled into flight release
- [ ] **FAA NOTAM API** — auto-populate NOTAMs for departure/arrival airports
- [ ] **CAMP** — maintenance tracking sync (aircraft status, next inspection)
- [ ] **Avinode** — ingest marketplace quote requests directly into trip queue
- [ ] **ADS-B** (FlightAware/FlightRadar24) — live flight tracking → auto update trip to `in_flight`

### Phase 4 — Operations
- [ ] Real-time updates via WebSocket (all dispatchers see live changes)
- [ ] Mobile-responsive design + PWA for crew on the go
- [ ] Push/SMS notifications for crew assignments
- [ ] PDF flight release generation
- [ ] Audit log for all dispatch actions
- [ ] Reporting dashboard (revenue, utilization, on-time performance)

---

*Built as an interview MVP — demonstrates full-stack capability and aviation domain knowledge.*
