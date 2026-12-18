# BlogSphere

BlogSphere is a full-stack MERN blogging platform where users can read, write, publish, and manage articles. It includes JWT authentication, role-based access control, blog publishing workflows, engagement features, and an admin dashboard.

**Live demo:** https://blog-sphere-lv7k.vercel.app  
**Backend API:** https://blog-sphere-8d85.onrender.com  
**Health check:** `https://blog-sphere-8d85.onrender.com/health`  
**API base:** `https://blog-sphere-8d85.onrender.com/api/v1`

## Project Highlights

- **Full-stack MERN app:** React (Vite) frontend, Express/Node.js REST API, MongoDB/Mongoose data layer.
- **Authentication & security:** JWT-based auth, bcrypt password hashing, protected API routes, role-based access (`user`, `admin`), rate limiting, and password reset flow.
- **Blog workflow:** create/edit/delete posts, draft vs published status, cover image upload, slug-based blog pages, tags/categories, related posts, and view counts.
- **Engagement features:** likes, bookmarks, and comments with ownership checks; admin moderation support for flagged comments.
- **Dashboards:** user workspace for managing content/profile and an admin panel for platform management.
- **Project artifacts:** seed script + demo data, admin promotion CLI, Postman collection (`docs/BlogSphere_Postman.json`), and deployment-ready config.

## Tech Stack

- **Frontend:** React 18, React Router, Vite, Context API, custom CSS design tokens
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Auth/Security:** JWT, bcrypt, role middleware, rate limiting
- **Uploads/Utils:** multer (local uploads), slugify/helpers, centralized error handling
- **Tooling/Deployment:** Postman, MongoDB Atlas, Render, Vercel

## Features

### Public
- Home page with featured/recent blog feeds
- Blog listing with search, category/tag filters, sorting, and pagination
- Blog detail page with content rendering, views, related posts, likes, bookmarks, and comments
- Author profile page with published posts
- About and contact pages (contact form submits inquiry)
- Register/login/forgot-password/reset-password flows

### Logged-in User (`user`)
- Session restore (`/auth/me`) and protected routes
- Personal dashboard with blog stats (published/drafts/views/likes)
- Create, edit, delete own blogs
- Save draft / publish / unpublish own blogs
- Like/unlike and bookmark/unbookmark blogs
- Add/edit/delete own comments
- Update profile (name, bio, avatar, social links) and change password

### Admin (`admin`)
- Admin dashboard overview stats
- Manage users (list/search, change role, suspend/activate)
- Manage blogs (list/search/filter, feature/unfeature, delete)
- Manage categories (create/update/delete with usage safeguards)
- Manage inquiries (list and update status)
- Review/dismiss flagged comments (API support)

## Route Map (Frontend)

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Home |
| `/blogs` | Public | Blog listing (search/filter/sort/pagination) |
| `/blogs/:slug` | Public | Blog detail (likes/bookmarks/comments) |
| `/authors/:id` | Public | Author profile |
| `/about`, `/contact` | Public | Info + contact form |
| `/login`, `/register` | Public | Authentication |
| `/forgot-password`, `/reset-password` | Public | Password recovery |
| `/dashboard` | User/Admin | Personal dashboard & post management |
| `/blogs/create` | User/Admin | Create blog |
| `/blogs/edit/:id` | User/Admin | Edit blog |
| `/bookmarks` | User/Admin | Saved blogs |
| `/profile` | User/Admin | Profile & password settings |
| `/admin` | Admin | Admin overview |
| `/admin/blogs` | Admin | Blog moderation/management |
| `/admin/users` | Admin | User management |
| `/admin/categories` | Admin | Category management |
| `/admin/inquiries` | Admin | Inquiry management |

## API Overview

**Local base URL:** `http://localhost:5000/api/v1`  
**Postman collection:** `docs/BlogSphere_Postman.json` (50-route capstone collection)

| Module | Examples | Notes |
|---|---|---|
| Health/Auth | `/health`, `/auth/register`, `/auth/login`, `/auth/me` | JWT auth, token verification, password change/reset |
| Users/Profile | `/users/profile`, `/users/authors`, `/users/:id/blogs` | Profile management + public author pages |
| Blogs | `/blogs`, `/blogs/slug/:slug`, `/blogs/my/all`, `/blogs/:id/publish` | CRUD, drafts/publish flow, search/filter/sort/pagination |
| Comments | `/blogs/:id/comments`, `/comments/:id` | Create/read/edit/delete comments (ownership enforced) |
| Likes/Bookmarks | `/blogs/:id/like`, `/bookmarks`, `/bookmarks/:blogId` | User engagement with duplicate protection |
| Categories/Tags | `/categories`, `/tags` | Category CRUD (admin) + public tag/category reads |
| Admin | `/admin/stats`, `/admin/users`, `/admin/blogs`, `/admin/inquiries` | Platform management & moderation |
| Inquiries | `/inquiries` | Public contact form submission |

> The backend also includes a few safe extra endpoints (e.g. upload helpers, comment flagging, related posts, password-reset utilities) beyond the minimum spec.

## Milestone-Wise Progress

| Milestone | What was built |
|---|---|
| **M1 — Static UI foundation** | Set up the React + Vite client, design tokens, and responsive base layout/components (navbar, footer, cards). |
| **M2 — Public pages & routing** | Built public pages and client-side routing (`/`, `/blogs`, `/blogs/:slug`, `/authors/:id`, `/about`, `/contact`, 404) with shared layout. |
| **M3 — Express server & MongoDB** | Created Express app, MongoDB connection, health endpoints, request logging, JSON 404/error handling, and safe server startup/shutdown. |
| **M4 — Auth & JWT** | Added User model with bcrypt hashing, register/login/me/logout APIs, JWT signing/verification, and auth middleware (`protect`) with token-version invalidation. |
| **M5 — Blog content API** | Implemented Category/Blog models and APIs for CRUD, publish/unpublish, slug lookup, search/filter/sort/pagination, tags, and author stats/feeds. |
| **M6 — Engagement API** | Added comments, likes, and bookmarks models/routes with ownership checks, duplicate protection, user-specific flags, and cascade cleanup on blog delete. |
| **M7 — Admin & moderation** | Added admin APIs for dashboard stats, user role/status management, blog moderation (feature/delete), and inquiry/comment moderation flows. |
| **M8 — Profiles, media & account security** | Added profile endpoints, avatar/cover uploads via multer, static upload serving, password change/reset flow, and rate limiting for sensitive routes. |
| **M9 — Local setup & demo data** | Added `.env.example`, seed script, `make-admin` CLI, bundled seed covers, and documented local setup/demo credentials. |
| **M10 — React API integration** | Connected frontend to backend using a shared API wrapper and `AuthContext`; wired live data/auth flows for public pages and engagement actions. |
| **M11 — Capstone spec compliance** | Aligned roles to `user/admin`, added required protected user/admin pages, wired route guards in React, and added the 50-route Postman collection. |
| **M12 — Demo content expansion** | Added 20 more MERN-focused sample blog posts to the seed data (total 32 blogs) to make demos and testing richer. |

## Local Setup

### 1) Clone & install

```bash
git clone https://github.com/kumarrounakdev/blog-sphere.git
cd blog-sphere
```

### 2) Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Create/update `server/.env`:

```dotenv
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/blogsphere
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173,http://localhost:4173
DISABLE_RATE_LIMIT=true
```

Run the API:

```bash
npm run dev
```

### 3) Frontend setup

```bash
cd ../client
npm install
npm run dev
```

Open `http://localhost:5173`.

## Seed Demo Data

Run from `server/` (this resets the target DB collections used by the seed script):

```bash
npm run seed
```

Demo password for seeded accounts: `Password123`

| Email | Role | Notes |
|---|---|---|
| `admin@blogsphere.dev` | Admin | Admin dashboard access |
| `aarav@blogsphere.dev` | User | Demo author/posts |
| `meera@blogsphere.dev` | User | Demo author/posts |
| `kabir@blogsphere.dev` | User | Demo author/posts |
| `reader@blogsphere.dev` | User | Reader account |

Promote/create an admin manually:

```bash
npm run make-admin -- someone@example.com
```

## Environment Variables (Summary)

### Backend (`server/.env`)
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — secret used to sign JWTs
- `JWT_EXPIRE` — token expiry (e.g. `7d`)
- `CLIENT_URL` — allowed frontend origin(s) for CORS
- `PORT` — API port (default `5000`)
- `DISABLE_RATE_LIMIT` — optional local/testing convenience

### Frontend (Vercel / local env)
- `VITE_API_URL` — backend API base (e.g. `https://blog-sphere-8d85.onrender.com/api/v1`)

## Deployment (Current Setup)

- **Frontend (Vercel)**
  - Root Directory: `client`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Env: `VITE_API_URL=https://blog-sphere-8d85.onrender.com/api/v1`
- **Backend (Render)**
  - Root Directory: `server`
  - Build Command: `npm install`
  - Start Command: `npm start`
  - Env: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `CLIENT_URL`, `NODE_ENV=production`
- **CORS:** `CLIENT_URL` must exactly match the deployed frontend origin.
- **Uploads:** local disk uploads are suitable for demo; production persistence should use object storage (e.g. S3/Cloudinary).

## Notes

- `.env` files are not committed.
- The Postman collection is included for API testing and review.
- The seed script is intended for demo/setup and clears/recreates seed collections in the target database.
