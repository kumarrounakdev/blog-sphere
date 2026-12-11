# BlogSphere

A MERN-stack blogging platform where anyone can read, write and publish
articles. Built with MongoDB, Express, React and Node.js.

## Status

**Milestone 5 — blog content API**

The API now stores the full publishing domain: categories, tags and blog posts
with drafts and publishing. Authors can create, edit, publish, unpublish and
delete their own articles and read their dashboard totals. Readers get search,
filters, sorting, pagination, curated feeds, related posts and view counting.
The client still renders its public pages from the local dummy data set; wiring
it to the API comes later.

### Blog API

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `GET` | `/blogs` | Public | Published blogs with search, filters, sorting and pagination |
| `GET` | `/blogs/featured` | Public | Featured published blogs |
| `GET` | `/blogs/trending` | Public | Most viewed published blogs |
| `GET` | `/blogs/recent` | Public | Newest published blogs |
| `GET` | `/blogs/slug/:slug` | Public | One published blog by slug |
| `GET` | `/blogs/:id` | Public | One published blog by id |
| `GET` | `/blogs/:id/related` | Public | Up to three published blogs in the same category |
| `POST` | `/blogs/:id/view` | Public | Increment the view counter |
| `GET` | `/blogs/my/all` | Bearer token | Every blog owned by the caller |
| `GET` | `/blogs/my/drafts` | Bearer token | The caller's drafts |
| `GET` | `/blogs/my/stats` | Bearer token | Dashboard totals for the caller |
| `POST` | `/blogs` | Bearer token | Create a draft or published article |
| `PUT` | `/blogs/:id` | Owner or admin | Update an article |
| `DELETE` | `/blogs/:id` | Owner or admin | Delete an article |
| `PATCH` | `/blogs/:id/publish` | Owner or admin | Move a draft to published |
| `PATCH` | `/blogs/:id/unpublish` | Owner or admin | Move a published article back to draft |

Query parameters for `GET /blogs`:

| Parameter | Values | Default |
|---|---|---|
| `search` | Any text, matched against title, excerpt, content and tags | empty |
| `category` | Category slug or ObjectId | empty |
| `tag` | A single tag | empty |
| `sort` | `newest`, `oldest`, `mostViewed`, `mostLiked` | `newest` |
| `page` | 1 and up | `1` |
| `limit` | 1 to 50 | `6` |

The list response adds pagination metadata:

```json
{
  "success": true,
  "message": "Blogs fetched successfully",
  "data": [],
  "meta": { "total": 42, "page": 1, "limit": 6, "totalPages": 7 }
}
```

Create an article with an existing category id or a typed name:

```bash
curl -X POST http://localhost:5000/api/v1/blogs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Learning Mongoose","excerpt":"A short tour","content":"Long form body","categoryName":"MongoDB","tags":["MongoDB"," Node ","mongodb"],"status":"published"}'
```

### Category API

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `GET` | `/categories` | Public | Categories with their published blog counts |
| `GET` | `/categories/:slug` | Public | One category by slug |
| `POST` | `/categories` | Admin | Create a category |
| `PUT` | `/categories/:id` | Admin | Rename or describe a category |
| `DELETE` | `/categories/:id` | Admin | Delete an unused category |

### Tag API

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `GET` | `/tags` | Public | Every tag used by a published blog, sorted |
| `GET` | `/tags/popular?limit=15` | Public | Tags ranked by published usage |

### Publishing rules

- **Drafts and published** — new blogs default to `draft`. Only `published`
  articles appear in public lists and single reads.
- **Category** — a write accepts `category` (ObjectId) or `categoryName`. A new
  name is created through `Category.findOrCreate`, which matches existing
  topics case-insensitively.
- **Slugs** — generated from the title with `buildUniqueSlug`; renaming a blog
  regenerates its slug and keeps it unique.
- **Tags** — trimmed, lowercased and de-duplicated by a pre-validate hook.
- **Ownership** — updates, deletes, publish and unpublish require the author or
  an admin; anyone else gets `403`.
- **Views** — `POST /blogs/:id/view` increments `viewsCount` atomically and
  only for a published article.
- **Errors** — controllers call `next(error)`; the central handler turns
  validation, cast and duplicate-key errors into one JSON shape.

## Milestone 4 recap — accounts and JWT authentication

- `User` model with bcrypt-hashed passwords and safe serialisation
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`,
  `POST /auth/logout`
- JWT access tokens carrying the user id, role and token version
- `protect` middleware for bearer-token routes, including suspension and
  stale-token checks
- Logout increments `tokenVersion`, invalidating earlier tokens

## Milestone 3 recap — Express server and MongoDB

- Express app with CORS allowlist from `CLIENT_URL`, JSON parsing up to 1 MB
  and `morgan` request logs
- Mongoose connection with `strictQuery` and a
  `MongoDB Connected: <host>/<database>` log
- Health probes at `/health` and `/api/v1/health`
- JSON 404 for unknown routes and a central error handler
- HTTP server boots only after MongoDB connects; `SIGINT`/`SIGTERM` close both

## Milestone 2 recap — public pages

All public pages share one layout and every navigation is client-side.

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
        │   ├── authController.js    # register, login, me, logout
        │   ├── blogController.js    # blog reads, writes and feeds
        │   ├── categoryController.js# category reads and admin writes
        │   └── tagController.js     # tag listing and popularity
        ├── middleware/
        │   ├── authMiddleware.js    # bearer-token protection
        │   ├── errorHandler.js      # JSON 404 and error handler
        │   └── roleMiddleware.js    # role-based access checks
        ├── models/
        │   ├── Blog.js        # article schema, tags and text index
        │   ├── Category.js    # topic schema and findOrCreate
        │   └── User.js        # schema, hashing and safe output
        ├── routes/
        │   ├── authRoutes.js  # /api/v1/auth
        │   ├── blogRoutes.js  # /api/v1/blogs
        │   ├── categoryRoutes.js # /api/v1/categories
        │   ├── healthRoutes.js# GET /health probe
        │   └── tagRoutes.js   # /api/v1/tags
        └── utils/
            ├── escapeRegex.js # safe RegExp input
            ├── generateToken.js # JWT signing helper
            └── slugify.js     # slug generation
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

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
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
