# Online Wedding Invitation

A digital wedding invitation for **Thanh Trúc & Xuân Yên**. Guests open their
personal invitation link, view the wedding details, confirm attendance (RSVP),
and leave wishes. The couple manages guests, RSVPs, and wishes from an admin
page.

- **Frontend:** React 18 + Vite
- **Backend:** Java 17, Spring Boot 3 (REST API under `/api`, JWT auth)
- **Database:** MySQL 8.0 (`wedding_db`, `utf8mb4`)

## The invitations

There are two invitations — one for each family — sharing the same design,
album, gift box, and wish book. RSVPs and guest lists are kept separate per
side.

| | Bride's side | Groom's side |
| --- | --- | --- |
| Date | **Sunday, 27 Dec 2026** | **Friday, 1 Jan 2027** |
| Ceremony | Lễ Vu Quy, 08:00 | Lễ Tân Hôn, 08:00 (bride pickup + ceremony) |
| Reception | 09:00–11:30 | 10:00–12:30 |
| Venue | Private home, Thạnh Hưng, An Giang | Private home, Hòa Thuận, An Giang |
| Slug / URL | `thanh-truc-xuan-yen-2712` → `http://localhost:5173/w/thanh-truc-xuan-yen-2712` | `thanh-truc-xuan-yen-0101` → `http://localhost:5173/w/thanh-truc-xuan-yen-0101` |

Names are always shown bride-first (**Thanh Trúc & Xuân Yên**, monogram T ♥ Y).

## Features

- **Cover + auto-scroll** — guests tap "Mở Thiệp" (Open Invitation); the page
  then scrolls gently on its own and stops for good as soon as the guest
  interacts.
- **Hero, countdown, invitation letter** with a monthly calendar and the
  lunar date, ceremony/reception cards with map links and downloadable
  `.ics` calendar files, and a program timeline per side.
- **Photo album** — 8 studio/ceremony photos in native aspect ratios with a
  lightbox (keyboard navigation supported).
- **Personalized guest links** — every guest gets a short code
  (`/w/<slug>?khach=<code>`), so the link never exposes the guest's name.
  Opening it shows "Thân Mời <guest name>" on the cover and pre-fills the
  RSVP name and party size. Invalid or missing codes fall back to
  "Quý khách".
- **RSVP** — attending / not attending, party size (hidden for
  non-attendees), stored per side.
- **Wish book** — wishes appear immediately (auto-approved) in a shared pool
  across both invitations; the page shows the 6 newest with a "see all"
  modal.
- **Gift box** — TPBank accounts for the bride and groom with VietQR codes
  rendered in the browser from the stored VietQR payloads.
- **Background music** — "Em Đồng Ý (I Do)" starts at second 16 when the
  invitation is opened and loops from there; a round toggle button pauses /
  resumes. Audio file: `frontend/public/audio/em-dong-y-i-do.mp3`;
  component: `frontend/src/components/MusicToggle.tsx`.
- **Admin** (`/admin`) — three sections only:
  - **Khách mời (Guests):** bride/groom tabs, bulk-add guests (one name per
    line, optional `| party size`), per-guest copyable invitation message
    (rich-text "Thân mời <name>" anchor for Teams/Gmail/Word plus a
    ready-to-send plain-text message for Zalo/Messenger), and a designed
    per-guest QR card (download PNG / copy image) plus a general QR per side.
  - **Xác nhận (RSVP):** responses split into bride/groom tabs with expected
    attending totals.
  - **Lời chúc (Wishes):** edit and delete only (no approve/reject step).

> **Photos are not in Git.** The cover, hero, and album images are binary
> files placed manually under `frontend/public/images/` (`cover.jpg`,
> `hero.jpg`, `album/album-*.jpg`). A fresh clone shows placeholders until
> the real photos are copied in.

## Project structure

```
online-wedding-invitation/
├── backend/               Spring Boot — REST API /api, JWT, JPA
├── frontend/              React + Vite — public invitation + admin pages
├── database/
│   ├── schema.sql         Creates wedding_db + tables (MySQL 8)
│   ├── seed.sql           Demo seed data
│   └── README.md          How to run schema + seed
├── docs/
│   ├── API.md             Full API contract (public / auth / admin)
│   ├── architecture.md    Architecture, request flow, JWT flow
│   └── database.md        Schema, ER diagram, seed notes
├── docker-compose.yml     3 services: mysql / backend / frontend
├── .gitignore
└── README.md              This file
```

## Requirements

- Java 17+
- Node.js 20+ and npm
- MySQL 8 **or** Docker + Docker Compose (recommended)

## Run with Docker Compose (recommended)

```bash
# From the project root
docker compose up -d --build

# Logs
docker compose logs -f backend
docker compose logs -f frontend
```

On first run, after MySQL is healthy, load the schema + seed:

```bash
docker compose exec -T mysql mysql -u root -p"${MYSQL_ROOT_PASSWORD:-rootpassword}" < database/schema.sql
docker compose exec -T mysql mysql -u root -p"${MYSQL_ROOT_PASSWORD:-rootpassword}" < database/seed.sql
```

(The backend also seeds the admin accounts and both weddings on startup via
`DataSeeder`, including slug renames and guest-code backfill; `seed.sql`
adds the full demo data set. See `database/README.md`.)

| Service | URL |
| --- | --- |
| Bride's invitation | http://localhost:5173/w/thanh-truc-xuan-yen-2712 |
| Groom's invitation | http://localhost:5173/w/thanh-truc-xuan-yen-0101 |
| Admin | http://localhost:5173/admin |
| Backend API | http://localhost:8080/api |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| MySQL | localhost:3306 (`wedding_db`) |

Stop:

```bash
docker compose down       # stop, keep data
docker compose down -v    # stop + DELETE MySQL data (dev only)
```

## Run the backend only (without Docker for the backend)

```bash
cd backend

# Needs MySQL running (docker compose up -d mysql, or a local MySQL),
# then schema + seed per database/README.md.
./mvnw spring-boot:run

# Backend at http://localhost:8080
```

**Quick trial with H2 (no MySQL)** — use the `dev` profile:

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

The `dev` profile uses in-memory H2: Hibernate creates the tables and
`DataSeeder` inserts the admins and weddings. Data is lost on shutdown; do
not use it for real data. With no profile selected (the default), the
backend uses MySQL.

## Run the frontend only (without Docker for the frontend)

```bash
cd frontend
npm install
npm run dev

# Frontend at http://localhost:5173
# (the backend must be running at http://localhost:8080, see above)
```

Production build:

```bash
cd frontend
npm run build
npm run preview
```

## Environment variables

Create a `.env` file in the project root (not committed — it is in
`.gitignore`). Every default in `docker-compose.yml` is for dev only.

| Variable | Default (dev) | Used by | Notes |
| --- | --- | --- | --- |
| `MYSQL_ROOT_PASSWORD` | `rootpassword` | MySQL | MySQL root password |
| `MYSQL_DATABASE` | `wedding_db` | MySQL / backend | Database name |
| `MYSQL_USER` | `wedding` | MySQL / backend | Application DB user |
| `MYSQL_PASSWORD` | `weddingpassword` | MySQL / backend | Application DB password |
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://mysql:3306/wedding_db?...` | Backend | JDBC URL (Compose builds it from the MySQL variables) |
| `SPRING_PROFILES_ACTIVE` | _(empty)_ | Backend | Empty = MySQL (default); `dev` = H2 trial mode |
| `JWT_SECRET` | `dev-secret-key-change-me-...` | Backend | JWT signing secret (min. 32 chars) — **must change in production** |
| `FRONTEND_URL` | `http://localhost:5173` | Backend | Frontend URL, used for CORS |
| `VITE_API_URL` | `http://localhost:8080/api` | Frontend | Backend API base URL (baked in at build time) |

Minimal `.env` example:

```env
MYSQL_ROOT_PASSWORD=change-the-root-password
MYSQL_DATABASE=wedding_db
MYSQL_USER=wedding
MYSQL_PASSWORD=change-this-password
JWT_SECRET=replace-with-a-long-random-secret-at-least-32-chars
```

## Admin accounts

Exactly two admin accounts exist, seeded by the backend `DataSeeder` on
startup (any other user rows are deleted):

| Username | Owner |
| --- | --- |
| `yendx` | Xuân Yên (groom) |
| `trucvtt` | Thanh Trúc (bride) |

Login is by username (not email) at `http://localhost:5173/admin/login` or
`POST /api/auth/login`. The seeded password is defined in
`backend/src/main/java/com/wedding/config/DataSeeder.java` — **change it
before deploying anywhere public**, along with `JWT_SECRET` and the MySQL
passwords.

## API summary

Full details (sample requests/responses, error codes) are in
[`docs/API.md`](docs/API.md). Swagger UI while the backend runs:
http://localhost:8080/swagger-ui.html

**Public** (no login required):

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/public/weddings/{slug}` | Invitation details (couple, times, venue, map URL) |
| GET | `/api/public/weddings/{slug}/timeline` | Story timeline |
| GET | `/api/public/weddings/{slug}/album` | Album photos |
| GET | `/api/public/weddings/{slug}/events` | Ceremony / reception events |
| GET | `/api/public/weddings/{slug}/wishes` | Approved wishes (shared pool) |
| GET | `/api/public/weddings/{slug}/gift-accounts` | Gift-box bank accounts (TPBank) |
| GET | `/api/public/weddings/{slug}/guests/{code}` | Resolve a personal link code to guest name + party size |
| POST | `/api/public/weddings/{slug}/rsvp` | Submit an RSVP |
| POST | `/api/public/weddings/{slug}/wishes` | Submit a wish (auto-approved) |

**Auth:**

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/auth/login` | Admin login (username + password), returns a JWT |

**Admin** (requires `Authorization: Bearer <token>`):

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/admin/guests?weddingId=` | List guests of one side (with personal codes) |
| POST | `/api/admin/guests?weddingId=` | Add one guest (code auto-generated) |
| POST | `/api/admin/guests/bulk?weddingId=` | Bulk-add guests from a list of names |
| PUT/DELETE | `/api/admin/guests/{id}` | Edit / delete a guest |
| GET | `/api/admin/rsvps?weddingId=` | RSVPs of one side |
| GET | `/api/admin/wishes` | All wishes (shared pool) |
| PUT | `/api/admin/wishes/{id}` | Edit a wish |
| DELETE | `/api/admin/wishes/{id}` | Delete a wish |
| GET/POST | `/api/admin/weddings` | List / create weddings |
| GET/PUT/DELETE | `/api/admin/weddings/{id}` | Wedding detail / update / delete |
| GET/POST/PUT/DELETE | `/api/admin/weddings/{id}/timeline` (+`/{itemId}`) | Manage timeline |
| GET/POST/PUT/DELETE | `/api/admin/weddings/{id}/album` (+`/{photoId}`) | Manage album |
| GET/POST/PUT/DELETE | `/api/admin/weddings/{id}/events` (+`/{eventId}`) | Manage events |
| GET/POST/PUT/DELETE | `/api/admin/weddings/{id}/gift-accounts` (+`/{accountId}`) | Manage gift accounts |
| GET | `/api/admin/dashboard/stats?weddingId=` | Dashboard statistics |

## More documentation

- [`docs/API.md`](docs/API.md) — full API contract
- [`docs/database.md`](docs/database.md) — schema, ER diagram, seed notes
- [`docs/architecture.md`](docs/architecture.md) — architecture, JWT flow, extension points
- [`database/README.md`](database/README.md) — how to run schema + seed
