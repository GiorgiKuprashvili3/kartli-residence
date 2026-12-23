# Kartli Residence — apartment sales website

**🔗 Live site: https://kartli.kupra.dev**

> The API runs on Render's free tier and sleeps when idle, so the first load can take about a minute.

Website for a 16-floor residential building: visitors pick a floor on the building, see which
apartments are available / reserved / sold, open each apartment's floor plan, 3D tour and
window view, calculate an installment plan, add a parking spot and send a request.
The sales team manages everything from an admin panel.

| Part | Stack |
|---|---|
| `frontend/` | Angular 22 (standalone components, signals), Three.js, Georgian + English |
| `backend/` | NestJS 12, TypeORM, PostgreSQL, JWT auth with roles, Swagger, Server-Sent Events |

> Names, prices, places, phone numbers and the construction timeline are sample data.
> Replace them before launch (see "What to replace").

## Run it locally

Requirements: Node.js 22.22.3+ or 24.15+, Docker (or your own PostgreSQL 14+).

```bash
# 1. database
docker compose up -d

# 2. backend
cd backend
cp .env.example .env          # set JWT_SECRET and the admin password
npm install
npm run seed                  # building, 88 units, 48 parking spots, admin user
# DEMO_STATUSES=true npm run seed:reset   ← random sold/reserved, for showing a demo
npm run start:dev             # http://localhost:3000/api, docs at /api/docs

# 3. frontend (new terminal)
cd frontend
npm install
npm start                     # http://localhost:4200
```

Admin panel: http://localhost:4200/admin, log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`.

## Features

**Public site**
- Street elevation of the building: each window is an apartment coloured by status; hover a floor for counts, click to open it
- Floor page: plan of the floor with every unit, prices, links to units, previous/next floor
- Apartment page: 2D plan with room areas, 3D tour (dollhouse + first-person walk), view from the window,
  price per m², installment calculator, parking add-on, request form
- Apartments list with filters (floor, type, status, view side, max price) and sorting
- Parking map (level −1, 48 spots: standard / wide / EV) with prices and status
- Location map with category filters, construction progress timeline, contact form
- Statuses and prices update live in every open browser (Server-Sent Events)
- Georgian (default) and English, remembered per visitor

**Admin panel** (`/admin`)
- Roles: **admin** (everything) and **sales** (statuses, leads; cannot change prices)
- Units: change status and price inline
- Bulk prices: e.g. floors 10–16 +5 %, rounded to $100
- Parking: status and price
- Leads: filter by status, notes, download CSV for Excel (Georgian text shows correctly)
- 3D models & photos: upload a `.glb` per layout, upload a real window-view photo per unit
- Progress: add monthly entries with a photo
- History: every status/price/model change with user and time

**Backend**
- Validation on every input, rate limiting on the request form and login, honeypot against bots
- New-request email to the sales team (SMTP settings in `.env`; without them leads are logged)
- Uploaded photos and 3D models are stored in the database and served at `/uploads/...`

## API

Swagger UI: `http://localhost:3000/api/docs`

| Method | Path | Who |
|---|---|---|
| GET | `/api/units?floor=&status=&category=&side=&maxPrice=&sort=` | public |
| GET | `/api/units/:code`, `/api/floors`, `/api/layouts`, `/api/parking`, `/api/progress` | public |
| GET | `/api/events` (SSE live updates) | public |
| POST | `/api/leads` | public (5/min per IP) |
| POST | `/api/auth/login` | public |
| PATCH | `/api/units/:code` `{status?, price?}` | admin, sales (price: admin) |
| POST | `/api/units/bulk-price` | admin |
| POST/DELETE | `/api/units/:code/view-photo` | admin |
| POST/DELETE | `/api/layouts/:code/model`, POST `/api/layouts/:code/plan` | admin |
| PATCH | `/api/parking/:code` | admin, sales |
| GET | `/api/leads`, `/api/leads/export.csv`; PATCH `/api/leads/:id` | admin, sales |
| POST/DELETE | `/api/progress` | admin |
| GET/POST | `/api/auth/users` | admin |
| GET | `/api/history` | admin, sales |

## How the building is described

`backend/src/seed/building-data.ts` is the single source:

- **Layouts** (`S1`, `A1` … `P2`, `K1`, `K2`): width, depth of the facade row and the corridor row,
  rooms left to right as `[kind, width in m]`, balcony m². The 2D plan and the generated 3D model
  are built from this, so a correct room list gives a correct plan.
- **floorPlan(f)**: which layouts sit on each floor, south row and north row.
- **pricePerM2**: starting price formula. After seeding, prices are managed in the admin panel.

Floors 1–2 are commercial, 3–14 have 6 apartments, 15–16 have 4 (two penthouses).
Unit numbers are floor × 100 + position: `703` = floor 7, unit 3.

## 3D models

Without an uploaded model, the site generates walls, windows, doors, balcony and simple furniture
from the room list. For a realistic tour, model each layout in Blender and upload it in
**Admin → 3D models & photos**:

- File → Export → glTF 2.0, format **glTF Binary (.glb)**
- 1 Blender unit = 1 metre, floor at height 0, facade (windows) facing **−Z**
- Apply transforms, bake or keep textures small (1–2K), enable **Draco** compression
- Aim for under 5 MB per model (upload limit 30 MB)

If you use Draco, add the decoder to the viewer: `DRACOLoader` from
`three/examples/jsm/loaders/DRACOLoader.js`, `loader.setDRACOLoader(draco)` in
`frontend/src/app/shared/viewer3d/viewer3d.component.ts`.

## What to replace before launch

- Developer name, address, phone, hours: `frontend/src/app/core/i18n.dict.ts`, `pages/home/home.component.html`
- Real layouts and floor plan: `backend/src/seed/building-data.ts`, then `npm run seed:reset` (deletes data!)
- Places on the location map: `frontend/src/app/pages/home/location/location.component.ts`
- Progress entries: delete the sample ones in Admin → Progress
- `JWT_SECRET`, admin password, SMTP settings in `backend/.env`

## Deploy

### Vercel + Render + Neon (current setup)

- **Frontend** → Vercel (project root `frontend/`, settings in `frontend/vercel.json`), deployed to
  https://kartli.kupra.dev on every push to `main`.
- The previous address, https://giorgikuprashvili3.github.io/kartli-residence/, redirects there
  (`deploy/github-pages/`, published by `.github/workflows/pages.yml`).
- `CORS_ORIGIN` on Render lists the addresses that may call the API. Add any new site address there.
- **Backend** → Render, described in `render.yaml`.
  Render dashboard → **New → Blueprint** → choose this repo → **Apply**.
- **PostgreSQL** → [Neon](https://console.neon.tech) free plan. Its connection string is `DATABASE_URL` on Render.
  Admin password: Render → `kartli-residence-api` → Environment → `ADMIN_PASSWORD`. Change it there and
  save; on the next start the seed resets the admin password to that value.
- The frontend calls `apiUrl` from `frontend/src/environments/environment.ts`. If Render gives the
  service a different URL, change it there and push.
- Free-tier limits: the API sleeps after 15 min idle (first request ~1 min). The Neon database doesn't
  expire. It holds 1 GB, uploaded files included, and pauses until the next month if it passes 100 compute
  hours or 5 GB of traffic.

### Own server

```bash
cd frontend && npm run build          # → frontend/dist/kartli/browser
cd backend && npm run build && NODE_ENV=production node dist/main
```

- Put both behind one domain; see `deploy/nginx.conf` (note the SSE block for `/api/events`).
- Production frontend calls the API on the same domain (`src/environments/environment.ts`).
- Set `DB_SYNC=false` in production and use TypeORM migrations for schema changes.
- Behind `deploy/nginx.conf`, set `CLIENT_IP_HEADER=x-real-ip` so request limits count per visitor.
- Back up the database; uploaded files are in it.
- For SEO, add server-side rendering with `ng add @angular/ssr`. The 3D viewer and
  live updates only run in the browser, so wrap them in `afterNextRender` when you do.
