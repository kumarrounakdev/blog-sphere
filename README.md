# BlogSphere

A MERN-stack blogging platform where anyone can read, write and publish
articles. Built with MongoDB, Express, React and Node.js.

## Status

**Milestone 4 — accounts and JWT authentication**

The API now has a `User` model and a complete register / login / me / logout
flow backed by JSON Web Tokens. Passwords are hashed with bcrypt before they
are stored, and protected routes receive the authenticated user on `req.user`.
Role-based authorisation and the remaining content models build on this in the
next milestones.

The client still renders its public pages from the local dummy data set; wiring
it to the API comes later.

### Authentication API

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Create an account and return a safe user plus a token |
| `POST` | `/auth/login` | Public | Verify credentials and return a safe user plus a token |
| `GET` | `/auth/me` | Bearer token | Return the authenticated user's profile |
| `POST` | `/auth/logout` | Bearer token | Invalidate every token issued before the call |

Register with `name`, `email`, `password` and an optional `role` of `reader` or
`author`:

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Reader","email":"reader@example.com","password":"Password123","role":"reader"}'
```

```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "_id": "…",
      "name": "Test Reader",
      "email": "reader@example.com",
      "role": "reader",
      "avatar": "",
      "bio": "",
      "socialLinks": { "github": "", "twitter": "", "linkedin": "" },
      "isSuspended": false,
      "createdAt": "…",
      "updatedAt": "…"
    },
    "token": "eyJhbGciOi…"
  }
}
```

Send the token on protected requests:

```bash
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer <token>"
```

### Authentication behaviour

- **Password storage** — a Mongoose pre-save hook bcrypt-hashes the password
  (cost 10) only when it changed. The hash uses `select: false`, so ordinary
  queries never load it.
- **Safe output** — every response uses `toSafeJSON()`. The hash, reset fields
  and token version are never serialised.
- **Tokens** — `jsonwebtoken` signs the user id, role and token version with
  `JWT_SECRET`, valid for `JWT_EXPIRE` (default `7d`).
- **Protected routes** — `protect` requires `Authorization: Bearer <token>`,
  verifies it, loads the user, refuses suspended accounts and compares the
  token version before exposing `req.user`.
- **Logout** — increments `tokenVersion`; tokens issued earlier then fail the
  version check even if they have not expired.
- **Roles** — `reader`, `author` and `admin`. Signup accepts only `reader` or
  `author`, so admin can never be self-assigned.
- **Account safety** — duplicate emails are rejected, and a wrong email or
  wrong password both return the same `401` message.

### Environment additions

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Signs and verifies access tokens. Use a long random value. |
| `JWT_EXPIRE` | Token lifetime such as `7d`, `12h` or `30m`. |

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Milestone 3 recap — Express server and MongoDB

- Express app with CORS allowlist from `CLIENT_URL`, JSON parsing up to 1 MB
  and `morgan` request logs
- Mongoose connection with `strictQuery` and a
  `MongoDB Connected: <host>/<database>` log
- Health probes at `/health` and `/api/v1/health` returning status, uptime,
  database state and a timestamp
- JSON 404 for unknown routes and a central error handler for Mongoose
  validation, cast and duplicate-key errors
- HTTP server boots only after MongoDB connects; `SIGINT`/`SIGTERM` close both
  the server and the database connection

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
        ├── controllers/
        │   └── authController.js # register, login, me, logout
        ├── middleware/
        │   ├── authMiddleware.js # bearer-token protection
        │   └── errorHandler.js   # JSON 404 and error handler
        ├── models/
        │   └── User.js        # schema, hashing and safe output
        ├── routes/
        │   ├── authRoutes.js  # /api/v1/auth
        │   └── healthRoutes.js# GET /health probe
        └── utils/
            └── generateToken.js # JWT signing helper
```

## Run the API

Copy the environment template and fill in a MongoDB connection string plus a
JWT secret:

```bash
cd server
cp .env.example .env
```

```dotenv
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/blogsphere
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRE=7d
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
