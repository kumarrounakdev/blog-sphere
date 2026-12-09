# BlogSphere

A MERN-stack blogging platform where anyone can read, write and publish
articles. Built with MongoDB, Express, React and Node.js.

## Status

**Milestone 3 — Express server and MongoDB**

The API now runs on Express, connects to MongoDB through Mongoose and exposes a
health endpoint. Configuration, CORS, JSON parsing, request logging, a JSON 404
and a central error handler are in place, so the feature routes in the next
milestone only need controllers and models.

The client still renders its public pages from the local dummy data set; wiring
it to the API comes later.

### API

| Method | Endpoint | What it returns |
|---|---|---|
| `GET` | `/health` | Service status, uptime, database state and timestamp |
| `GET` | `/api/v1/health` | Same probe under the versioned API prefix |

Both return `200` with the same JSON body:

```json
{
  "success": true,
  "message": "BlogSphere API is running",
  "data": {
    "status": "ok",
    "uptime": "12s",
    "database": "connected",
    "timestamp": "2026-12-09T07:30:00.000Z"
  }
}
```

Any unmatched route returns a JSON `404`, and unhandled errors return
`{ "success": false, "message": "…" }`. Stack traces are included only when
`NODE_ENV=development`.

### Server behaviour

- **Configuration** — `dotenv` loads `server/.env` before any module reads
  `process.env`; a missing `MONGO_URI` stops startup with a clear message.
- **Database** — Mongoose runs with `strictQuery` enabled and logs
  `MongoDB Connected: <host>/<database>` once the connection is ready.
- **CORS** — only the origins listed in `CLIENT_URL` are allowed. Requests
  without an `Origin` header (curl, Postman, probes) still pass.
- **Request handling** — JSON bodies up to 1 MB and `morgan` request logs.
- **Lifecycle** — the HTTP server starts only after MongoDB connects, and
  `SIGINT`/`SIGTERM` close both the server and the database connection.

## Milestone 2 recap — public pages

All public pages share one layout and every navigation is client-side: the URL
changes without a full page reload.

| Route | Page | What it shows |
|---|---|---|
| `/` | Home | Hero, topic chips, latest article grid |
| `/blogs` | Blog listing | Every article, search and category filters from the URL |
| `/blogs/:slug` | Blog detail | Full article, byline, tags, related posts |
| `/authors/:id` | Author profile | Bio, join date, stats and that author's articles |
| `/about` | About | Project story, tech stack, roadmap, FAQ |
| `/contact` | Contact | Validated contact form with a success state |
| `*` | 404 | Friendly not-found page with recovery links |

## Milestone 1 recap — static interface

- Vite + React 18 client in `client/`
- Design tokens (colors, typography, spacing, radii, motion) in
  `client/src/styles/index.css`
- Responsive Navbar, Footer and BlogCard components
- Layout verified at 375px, 768px and 1280px

## Project structure

```text
blogsphere/
├── client/                    # Vite + React front end
│   ├── public/                # static assets (covers, favicon)
│   └── src/
│       ├── components/
│       │   ├── blog/          # BlogCard
│       │   ├── common/        # shared SVG icons
│       │   └── layout/        # Layout, Navbar, Footer
│       ├── data/              # dummy articles, authors and topics
│       ├── pages/             # route components
│       ├── styles/            # index.css with design tokens
│       ├── utils/             # date, reading-time and initial helpers
│       ├── App.jsx            # route table
│       └── main.jsx           # BrowserRouter entry point
└── server/                    # Express + MongoDB API
    ├── package.json           # dependencies and start/dev scripts
    ├── .env.example           # documented environment template
    └── src/
        ├── app.js             # Express app, middleware and routes
        ├── server.js          # dotenv, MongoDB, HTTP bootstrap
        ├── config/
        │   └── db.js          # Mongoose connection helper
        ├── middleware/
        │   └── errorHandler.js# JSON 404 and central error handler
        └── routes/
            └── healthRoutes.js# GET /health probe
```

## Run the API

Copy the environment template and fill in a MongoDB connection string:

```bash
cd server
cp .env.example .env
```

```dotenv
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/blogsphere
CLIENT_URL=http://localhost:5173,http://localhost:4173
```

Install and start:

```bash
cd server
npm install
npm run dev
```

The console prints `MongoDB Connected: …` followed by the listening URL.
Check the probe at http://localhost:5000/health.

Use `npm start` for a production-style run without nodemon.

## Run the client

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

Production build:

```bash
cd client
npm run build
npm run preview
```

## Client routing

`main.jsx` wraps the app in `BrowserRouter`. `App.jsx` declares a single
parent route that renders `Layout`, and each page is a child route rendered
through `<Outlet />`. A small `ScrollToTop` helper resets scroll on navigation.

Search and category state live in the URL:

```text
/blogs?search=react
/blogs?category=mongodb
```

## Design tokens

All colors, font families, type sizes, spacing, radii, shadows and motion
values live as CSS custom properties on `:root` in
`client/src/styles/index.css`. Components only reference those variables, so
the palette and rhythm can be changed in one place.
