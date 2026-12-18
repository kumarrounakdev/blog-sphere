# BlogSphere

BlogSphere is a full-stack MERN blogging platform where users can read, write, and manage articles. It includes JWT authentication, role-based access control, blog publishing workflows, engagement features, and an admin dashboard.

**Live demo:** https://blog-sphere-lv7k.vercel.app  
**Backend API:** https://blog-sphere-8d85.onrender.com (health: `/health`, API base: `/api/v1`)

## What Recruiters Can See in This Project

- **End-to-end MERN implementation:** React (Vite) frontend + Express/Node.js API + MongoDB/Mongoose.
- **Auth & security:** JWT login/register, bcrypt password hashing, protected routes, RBAC (`user` / `admin`), rate limiting, password reset flow.
- **Blog product features:** create/edit/delete drafts, publish/unpublish, cover uploads, search/filter/sort/pagination, tags/categories, related posts, view counts.
- **Engagement:** likes, bookmarks, and comments (with ownership checks; moderation/admin controls).
- **User & admin dashboards:** user workspace (dashboard/create/edit/bookmarks/profile) and admin modules (overview/blogs/users/categories/inquiries).
- **Delivery artifacts:** seeded demo data, Postman collection (`docs/BlogSphere_Postman.json`), and deployment-ready frontend/backend configuration.

## Tech Stack

- **Frontend:** React 18, React Router, Vite, custom CSS (design tokens)
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, multer, rate limiting
- **Tools/Deploy:** Postman, MongoDB Atlas, Render (API), Vercel (client)

## Milestone-Wise Progress

| Milestone | What was built |
|---|---|
| **M1 — Static UI foundation** | Vite + React setup, design tokens, responsive layout (navbar/footer/cards) and base styling. |
| **M2 — Public pages & routing** | Public routes (`/`, `/blogs`, `/blogs/:slug`, `/authors/:id`, `/about`, `/contact`, `404`) with shared layout and URL-based filtering. |
| **M3 — Express server & MongoDB** | Express app bootstrap, MongoDB connection, health endpoints, JSON 404/error handling, clean server startup/shutdown. |
| **M4 — Auth & JWT** | User model (bcrypt + safe output), register/login/me/logout, JWT middleware (`protect`) and token invalidation via `tokenVersion`. |
| **M5 — Blog content API** | Category/Blog models, blog CRUD + publish/unpublish, public blog feeds (featured/recent/trending/related), search/filter/sort/pagination, tags, author stats. |
| **M6 — Engagement API** | Comments, likes, bookmarks (unique user-item constraints), ownership checks, public/private reads, and cascade cleanup on blog delete. |
| **M7 — Admin & moderation** | Admin stats/users/blogs/inquiries APIs, role/status management, featured toggle, comment flag/moderation, inquiry triage. |
| **M8 — Profiles, media & account security** | Profile APIs, avatar/cover uploads (multer), static `/uploads`, password change/reset, auth/contact rate limiters. |
| **M9 — Local setup & demo data** | `.env.example`, `npm run seed`, `npm run make-admin` CLI, bundled seed covers, documented demo accounts. |
| **M10 — React API integration** | API wrapper (`services/api.js`), `AuthContext` session restore, protected UI flows, live data for home/list/detail/author/contact, likes/bookmarks/comments in UI. |
| **M11 — Capstone spec compliance** | Aligned roles to `user/admin`, wired protected user pages and admin modules in React, added 50-route Postman collection and README spec notes. |
| **M12 — Demo content expansion** | Added 20 more MERN-focused sample blog posts to seed data (32 total blogs) for a richer demo. |

## Core Features (Current)

### Public
- Browse blogs with search, category/tag filters, sorting, and pagination
- Read blog detail pages with views, related posts, likes/bookmarks/comments
- View author profiles and published posts
- Submit contact/inquiry form

### Authenticated User (`user`)
- Register/login/logout, session restore
- Dashboard with personal blog stats and post management
- Create/edit/delete own blogs, save drafts, publish/unpublish
- Like, bookmark, and comment on blogs
- Manage profile (avatar/bio/social links) and change password

### Admin (`admin`)
- Admin dashboard overview stats
- Manage users (role/status), blogs (feature/delete), categories, and inquiries
- Moderate flagged comments (supported by API)

## API & Postman

- **Base URL (local):** `http://localhost:5000/api/v1`
- **Health:** `GET /health` or `GET /api/v1/health`
- **Postman collection:** `docs/BlogSphere_Postman.json` (50-route capstone collection)

The API covers auth, users/profiles, blogs, comments, likes, bookmarks, categories, tags, admin, and inquiries (plus a few safe extra endpoints like password reset/verification/upload helpers).

## Project Structure (Quick View)

```text
blogsphere/
├── client/                 # React + Vite frontend
│   ├── src/components/     # auth/blog/common/layout components
│   ├── src/pages/          # public, user, and admin pages
│   ├── src/context/        # AuthContext
│   └── src/services/       # API wrapper
├── server/                 # Express + MongoDB backend
│   ├── src/controllers/    # route handlers
│   ├── src/routes/         # API route modules
│   ├── src/models/         # Mongoose schemas
│   ├── src/middleware/     # auth/role/rate-limit/upload/error handlers
│   ├── scripts/            # seed.js, makeAdmin.js
│   └── uploads/            # served uploads / seeded covers
└── docs/
    └── BlogSphere_Postman.json
```

## Local Setup

### 1) Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Example `server/.env`:

```dotenv
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/blogsphere
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173,http://localhost:4173
DISABLE_RATE_LIMIT=true
```

### 2) Frontend

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` (Vite proxies `/api` and `/uploads` to the backend in dev).

## Demo Data (Seed)

From `server/` (resets the target DB collections):

```bash
npm run seed
```

Demo password for seeded accounts: `Password123`

| Email | Role |
|---|---|
| `admin@blogsphere.dev` | Admin |
| `aarav@blogsphere.dev` | User |
| `meera@blogsphere.dev` | User |
| `kabir@blogsphere.dev` | User |
| `reader@blogsphere.dev` | User |

Promote/create admin manually:

```bash
npm run make-admin -- someone@example.com
```

## Deployment Notes

- **Frontend (Vercel):** Root `client`, build `npm run build`, output `dist`, env `VITE_API_URL=https://<your-backend>/api/v1`
- **Backend (Render):** Root `server`, build `npm install`, start `npm start`, set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`
- **CORS:** `CLIENT_URL` must match the deployed frontend origin exactly.
- **Uploads note:** local disk uploads (`server/uploads`) are fine for demo; production persistence should use cloud storage (e.g., S3/Cloudinary).

## Notes

- `.env` files are intentionally not committed.
- The Postman collection is included for API testing/review.
- The seed script is for demo/setup convenience and clears existing seed collections in the target database.
