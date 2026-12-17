# BlogSphere

A MERN-stack blogging platform where anyone can read, write and publish
articles. Built with MongoDB, Express, React and Node.js.

## Status

**Milestone 10 â€” React API integration and authentication**

The client now reads from the Express API instead of the dummy data set. A
single fetch wrapper handles tokens, timeouts and errors, while `AuthContext`
restores sessions and powers login, registration and password recovery pages.
Home, archive, article, author and contact pages all call the backend; article
views also support live likes, bookmarks and comments. Vite proxies `/api` and
`/uploads` so local development needs no CORS exceptions.

Milestone 9 made the API easy to bring up from an empty database. An expanded
`.env.example` documents Atlas and local MongoDB connections, JWT secrets,
CORS origins and the optional rate-limit bypass. `npm run seed` fills the
database with demo users, categories, articles, comments, likes, bookmarks and
inquiries, while `npm run make-admin -- <email>` promotes or creates an admin
account from the command line. Bundled SVG covers give seeded articles ready
images under `/uploads`.

Milestone 8 added the account and media API described below: signed-in users can
read and update their own profile, upload an avatar, and change or reset a
password. Public author pages expose a safe profile and paginated published
posts, and the authors list ranks active writers by published output. Blog
covers and avatars are stored on disk behind multer checks and served from
`/uploads`. Auth and contact routes are rate limited.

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

### Auth and account API

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `POST` | `/auth/register` | Public, rate limited | Create an account |
| `POST` | `/auth/login` | Public, rate limited | Log in and receive a token |
| `GET` | `/auth/me` | Bearer token | Return the current user |
| `POST` | `/auth/logout` | Bearer token | Bump tokenVersion to invalidate old tokens |
| `PUT` | `/auth/change-password` | Bearer token | Change the password and return a fresh token |
| `GET` | `/auth/verify-token` | Bearer token | Confirm the session is still valid |
| `POST` | `/auth/forgot-password` | Public, rate limited | Issue a reset link |
| `POST` | `/auth/reset-password` | Public, rate limited | Reset the password with a token |

Password reset stores only a SHA-256 hash of the token with a 30 minute expiry.
The forgot-password response is the same whether or not the email exists. In
development the reset link is logged and also returned as `devResetLink`.

### Profile and author API

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `GET` | `/users/profile` | Bearer token | The caller's safe profile |
| `PATCH` | `/users/profile` | Bearer token | Update name, bio, avatar or social links |
| `PUT` | `/users/profile` | Bearer token | Same as `PATCH` |
| `POST` | `/users/avatar` | Bearer token | Upload an avatar image |
| `GET` | `/users/authors` | Public | Active authors and admins with published counts |
| `GET` | `/users/:id` | Public | A safe public author profile |
| `GET` | `/users/:id/blogs` | Public | Paginated published blogs for one author |

Profile updates can switch between `reader` and `author`; granting or removing
`admin` stays in the admin panel.

### Upload API

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `POST` | `/uploads/cover` | Bearer token | Upload a blog cover image |
| `POST` | `/uploads/avatar` | Bearer token | Upload an avatar image |

Uploads accept JPEG, PNG or WebP files (`cover` up to 5 MB, `avatar` up to 2
MB) and return a public `/uploads/...` URL. The `server/uploads/` directory is
served as static files.

### Engagement API

Comments live under the blog they belong to and, once written, are managed by
their own id.

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `GET` | `/blogs/:id/comments` | Public | Comments on a published blog, newest first |
| `POST` | `/blogs/:id/comments` | Bearer token | Add a comment |
| `GET` | `/comments/my` | Bearer token | The caller's comments with a blog summary |
| `PATCH` | `/comments/:id` | Comment author | Edit a comment and mark it edited |
| `PUT` | `/comments/:id` | Comment author | Same as `PATCH` |
| `DELETE` | `/comments/:id` | Comment author or admin | Delete a comment |
| `POST` | `/comments/:id/flag` | Bearer token | Flag someone else's comment for moderation |

Likes belong to a blog, so they sit on the blog router.

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `POST` | `/blogs/:id/like` | Bearer token | Like a published blog |
| `DELETE` | `/blogs/:id/like` | Bearer token | Remove the caller's like |
| `GET` | `/blogs/:id/like-status` | Bearer token | Whether the caller liked it, plus the total |
| `GET` | `/blogs/:id/likers` | Public | People who liked the blog, newest first |

Bookmarks are private to the reader and mounted separately. Every route needs a
token, and a save accepts either `/bookmarks/:blogId` or `POST /bookmarks` with
`{ "blogId": "..." }` in the body.

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `GET` | `/bookmarks` | Bearer token | The caller's saved blogs, newest first |
| `GET` | `/bookmarks/check/:blogId` | Bearer token | Whether the caller saved this blog |
| `GET` | `/bookmarks/:blogId` | Bearer token | Same status lookup by path |
| `POST` | `/bookmarks` | Bearer token | Save a blog using `blogId` in the body |
| `POST` | `/bookmarks/:blogId` | Bearer token | Save a blog by path |
| `DELETE` | `/bookmarks/:blogId` | Bearer token | Remove a saved blog |

### Contact API

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `POST` | `/inquiries` | Public, rate limited | Submit the contact form |

The body needs `name`, `email`, `subject` and `message`. A new inquiry starts
with status `new` and is stored for the admin queue.

### Admin API

Every route under `/api/v1/admin` runs `protect` and then
`authorizeRoles('admin')`, so a missing token answers `401` and any non-admin
account answers `403`.

| Method | Endpoint | What it does |
|---|---|---|
| `GET` | `/admin/stats` | Users, blogs, published blogs, drafts, comments and new inquiries |
| `GET` | `/admin/users?search=&role=` | Accounts with a safe payload, newest first |
| `PATCH` | `/admin/users/:id/role` | Move an account between user and admin |
| `PATCH` | `/admin/users/:id/status` | Suspend or reactivate an account |
| `GET` | `/admin/comments/flagged` | Flagged comments with author and blog populated |
| `PATCH` | `/admin/comments/:id/dismiss` | Clear a report without deleting the comment |
| `GET` | `/admin/blogs?search=&status=` | Every author's blogs, drafts included |
| `PATCH` | `/admin/blogs/:id/feature` | Toggle the featured flag |
| `DELETE` | `/admin/blogs/:id` | Delete any blog and its engagement |
| `GET` | `/admin/inquiries?status=` | Contact messages plus the new-message count |
| `PATCH` | `/admin/inquiries/:id/status` | Move an inquiry through new, read and resolved |

### Category and tag API

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `GET` | `/categories` | Public | Categories with their published blog counts |
| `GET` | `/categories/:slug` | Public | One category by slug |
| `POST` | `/categories` | Admin | Create a category |
| `PUT` | `/categories/:id` | Admin | Rename or describe a category |
| `DELETE` | `/categories/:id` | Admin | Delete an unused category |
| `GET` | `/tags` | Public | Every tag used by a published blog, sorted |
| `GET` | `/tags/popular?limit=15` | Public | Tags ranked by published usage |

### Rules worth knowing

- **Passwords** â€” hashed with bcrypt, never returned. Changing or resetting a
  password bumps `tokenVersion` and returns a fresh token.
- **Rate limits** â€” register/login, password reset and contact submissions have
  their own limiters. Limits are skipped only when `DISABLE_RATE_LIMIT=true`
  in development or test.
- **Uploads** â€” only JPEG, PNG and WebP are accepted. Filenames are random and
  multer errors return JSON, not HTML.
- **Public profiles** â€” suspended accounts answer `404`; the public payload
  never includes email, password or suspension internals.
- **Ownership** â€” blog writes require the author or an admin. Admin role
  changes and suspensions go through the admin panel.
- **Cleanup** â€” deleting a blog removes its comments, likes and bookmarks
  together before the blog row itself.

## Local setup scripts

Copy `server/.env.example` to `server/.env` and fill in the MongoDB URI, JWT
secret and client origins. The seeded demo accounts all use the password
`Password123`:

| Email | Role |
|---|---|
| `admin@blogsphere.dev` | Admin dashboard and moderation |
| `aarav@blogsphere.dev` | User (demo posts) |
| `meera@blogsphere.dev` | User (demo posts) |
| `kabir@blogsphere.dev` | User (drafts/comments) |
| `reader@blogsphere.dev` | User (reader account) |

From `server/`:

```bash
npm run seed
npm run make-admin -- aarav@blogsphere.dev
npm run make-admin -- new@example.com --create --name "New Admin" --password "Secret123"
```

`seed` clears the main collections before inserting the demo catalogue, so run
it only against a database you are happy to reset. `make-admin` promotes an
existing email, or creates one with `--create`; it ignores tokens that were
issued before the promotion, so log in again after changing a role.

## Milestone 10 recap â€” React API integration

- Shared fetch wrapper, query helper, media URL helper and sanitized renderer
- Auth provider, session restore, route guards and session-aware navbar
- Home, archive and author pages driven by server filters and pagination
- Article detail with views, related posts, likers, likes, bookmarks and comments
- Login, registration, forgot-password and reset-password pages
- Vite proxy for `/api` and `/uploads` in dev and preview

## Milestone 9 recap â€” local setup and demo data

- Expanded environment template with Atlas/local database and rate-limit notes
- `npm run seed` demo catalogue and `npm run make-admin` CLI helper
- Bundled SVG covers and documented demo accounts

## Milestone 8 recap â€” profiles, media and account security

- Profile read/update, public author pages, authors list and avatar upload
- JWT verify, password change and hashed forgot/reset token flow
- Multer cover/avatar uploads with static `/uploads` serving
- Auth, password reset and contact rate limiters

## Milestone 7 recap â€” administration and moderation API

- Contact form storage and admin triage for inquiries
- Admin stats, user search, role changes and suspension controls
- Flagged-comment queue with dismiss
- Admin blog list, feature toggle and cascade delete

## Milestone 6 recap â€” engagement API

- `Comment`, `Like` and `Bookmark` models, with unique blog-and-user pairs for
  likes and bookmarks
- Comment create, read, edit, delete and flag plus `/comments/my`
- Like and unlike with `likesCount` maintenance, like status and a public
  likers list
- Bookmark save, remove, check and a populated saved list
- `optionalAuth` and `withUserFlags` adding `isLiked` and `isBookmarked` to
  public blog reads
- Cascade cleanup of comments, likes and bookmarks when a blog is deleted

## Milestone 5 recap â€” blog content API

- `Category` and `Blog` models with unique slugs, tag normalisation and a text
  index for search
- Category reads for everyone and admin-only create, rename and delete
- Blog create, update, delete, publish and unpublish for the author or an admin
- Drafts kept out of public reads and served through `/blogs/my/*` instead
- Search, category and tag filters, four sort orders and pagination
- Featured, trending, recent and related feeds plus atomic view counting
- Tag listing and a popularity ranking built from published blogs
- Dashboard totals for an author's drafts, published posts, views and likes

## Milestone 4 recap â€” accounts and JWT authentication

- `User` model with bcrypt-hashed passwords and safe serialisation
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`,
  `POST /auth/logout`
- JWT access tokens carrying the user id, role and token version
- `protect` middleware for bearer-token routes, including suspension and
  stale-token checks
- Logout increments `tokenVersion`, invalidating earlier tokens

## Milestone 3 recap â€” Express server and MongoDB

- Express app with CORS allowlist from `CLIENT_URL`, JSON parsing up to 1 MB
  and `morgan` request logs
- Mongoose connection with `strictQuery` and a
  `MongoDB Connected: <host>/<database>` log
- Health probes at `/health` and `/api/v1/health`
- JSON 404 for unknown routes and a central error handler
- HTTP server boots only after MongoDB connects; `SIGINT`/`SIGTERM` close both

## Milestone 2 recap â€” public pages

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

## Milestone 1 recap â€” static interface

- Vite + React 18 client in `client/`
- Design tokens (colors, typography, spacing, radii, motion) in
  `client/src/styles/index.css`
- Responsive Navbar, Footer and BlogCard components
- Layout verified at 375px, 768px and 1280px

## Project structure

```text
blogsphere/
â”œâ”€â”€ client/                    # Vite + React front end
â”‚   â”œâ”€â”€ public/                # static assets (covers, favicon)
â”‚   â””â”€â”€ src/
â”‚       â”œâ”€â”€ components/
â”‚       â”‚   â”œâ”€â”€ auth/          # ProtectedRoute, AdminRoute
â”‚       â”‚   â”œâ”€â”€ blog/          # BlogCard, LikeButton, BookmarkButton, comments
â”‚       â”‚   â”œâ”€â”€ common/        # icons and shared async UI states
â”‚       â”‚   â””â”€â”€ layout/        # Layout, Navbar, Footer
â”‚       â”œâ”€â”€ context/           # AuthProvider and useAuth
â”‚       â”œâ”€â”€ data/              # original dummy catalogue (legacy)
â”‚       â”œâ”€â”€ hooks/             # useTheme
â”‚       â”œâ”€â”€ pages/             # route components
â”‚       â”œâ”€â”€ services/          # api fetch wrapper and query helpers
â”‚       â”œâ”€â”€ styles/            # index.css with design tokens
â”‚       â”œâ”€â”€ utils/             # formatting, sanitizing and slug helpers
â”‚       â”œâ”€â”€ App.jsx            # route table
â”‚       â””â”€â”€ main.jsx           # BrowserRouter entry point
â””â”€â”€ server/                    # Express + MongoDB API
    â”œâ”€â”€ package.json           # dependencies and start/dev scripts
    â”œâ”€â”€ .env.example           # documented environment template
    â”œâ”€â”€ scripts/               # seed and make-admin CLI helpers
    â”œâ”€â”€ uploads/               # demo covers + gitignored user uploads
    â””â”€â”€ src/
        â”œâ”€â”€ app.js             # Express app, middleware and routes
        â”œâ”€â”€ server.js          # dotenv, MongoDB, HTTP bootstrap
        â”œâ”€â”€ config/
        â”‚   â””â”€â”€ db.js          # Mongoose connection helper
        â”œâ”€â”€ controllers/
        â”‚   â”œâ”€â”€ adminController.js    # stats, users, moderation, blogs
        â”‚   â”œâ”€â”€ authController.js    # auth, password change/reset
        â”‚   â”œâ”€â”€ blogController.js    # blog reads, writes, covers
        â”‚   â”œâ”€â”€ bookmarkController.js# saved blogs and status checks
        â”‚   â”œâ”€â”€ categoryController.js# category reads and admin writes
        â”‚   â”œâ”€â”€ commentController.js # comment reads, writes, flags
        â”‚   â”œâ”€â”€ inquiryController.js # contact form and admin triage
        â”‚   â”œâ”€â”€ likeController.js    # likes, status and likers
        â”‚   â”œâ”€â”€ tagController.js     # tag listing and popularity
        â”‚   â””â”€â”€ userController.js    # profile, authors, avatars
        â”œâ”€â”€ middleware/
        â”‚   â”œâ”€â”€ authMiddleware.js    # protect and optionalAuth
        â”‚   â”œâ”€â”€ errorHandler.js      # JSON 404 and error handler
        â”‚   â”œâ”€â”€ rateLimiter.js       # auth/reset/contact limits
        â”‚   â”œâ”€â”€ roleMiddleware.js    # role-based access checks
        â”‚   â””â”€â”€ uploadMiddleware.js  # multer image uploads
        â”œâ”€â”€ models/
        â”‚   â”œâ”€â”€ Blog.js        # article schema, tags and text index
        â”‚   â”œâ”€â”€ Bookmark.js    # saved blog and user, unique pair
        â”‚   â”œâ”€â”€ Category.js    # topic schema and findOrCreate
        â”‚   â”œâ”€â”€ Comment.js     # comment content and moderation fields
        â”‚   â”œâ”€â”€ ContactMessage.js # contact form and triage status
        â”‚   â”œâ”€â”€ Like.js        # blog and user, unique pair
        â”‚   â””â”€â”€ User.js        # schema, hashing and safe output
        â”œâ”€â”€ routes/
        â”‚   â”œâ”€â”€ adminRoutes.js # /api/v1/admin
        â”‚   â”œâ”€â”€ authRoutes.js  # /api/v1/auth
        â”‚   â”œâ”€â”€ blogRoutes.js  # /api/v1/blogs with comments and likes
        â”‚   â”œâ”€â”€ bookmarkRoutes.js # /api/v1/bookmarks
        â”‚   â”œâ”€â”€ categoryRoutes.js # /api/v1/categories
        â”‚   â”œâ”€â”€ commentRoutes.js # /api/v1/comments
        â”‚   â”œâ”€â”€ healthRoutes.js# GET /health probe
        â”‚   â”œâ”€â”€ inquiryRoutes.js # /api/v1/inquiries
        â”‚   â”œâ”€â”€ tagRoutes.js   # /api/v1/tags
        â”‚   â”œâ”€â”€ uploadRoutes.js# /api/v1/uploads
        â”‚   â””â”€â”€ userRoutes.js  # /api/v1/users
        â””â”€â”€ utils/
            â”œâ”€â”€ escapeRegex.js # safe RegExp input
            â”œâ”€â”€ generateToken.js # JWT signing helper
            â”œâ”€â”€ mailer.js      # password reset link helper
            â””â”€â”€ slugify.js     # slug generation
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

The console prints `MongoDB Connected: â€¦` followed by the listening URL.
Check the probe at http://localhost:5000/health.

Use `npm start` for a production-style run without nodemon.

## Client API layer

The browser talks to the API through `client/src/services/api.js`. It defaults
to the Vite proxy path `/api/v1`, can be pointed at a full URL with
`VITE_API_URL`, attaches the stored bearer token, aborts slow requests and
turns any `success: false` response into an error with a readable message.
Uploaded image paths are normalised by `mediaUrl`, so `/uploads/...` keeps
working when the API lives on another origin.

`AuthContext` restores a session from `/auth/me` on startup and exposes
`login`, `register`, `logout`, `refreshUser` and `updateUser` to the tree. The
navbar switches between guest and signed-in actions from that context, and the
theme hook persists the chosen light/dark mode in local storage.

Article content is rendered with a small Markdown-like formatter. It supports
headings, lists, bold, emphasis, inline code and links, and passes the result
through DOMPurify before injecting it into the page.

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
through `<Outlet />`. Protected pages use `ProtectedRoute`; admin pages use
`AdminRoute` (redirects non-admin users to home).

| Route | Access | Page |
|---|---|---|
| `/` | Public | Home |
| `/blogs` | Public | Blog listing (search/filter/sort/pagination) |
| `/blogs/:slug` | Public | Blog detail (likes, bookmarks, comments) |
| `/authors/:id` | Public | Author profile |
| `/about`, `/contact` | Public | About and contact form |
| `/login`, `/register` | Public | Auth |
| `/dashboard` | Logged in | User dashboard (published/drafts/stats) |
| `/blogs/create` | Logged in | Create blog |
| `/blogs/edit/:id` | Logged in | Edit blog |
| `/bookmarks` | Logged in | Saved blogs |
| `/profile` | Logged in | Profile and password |
| `/admin/*` | Admin only | Overview, blogs, users, categories, inquiries |

Search and category state live in the URL:

```text
/blogs?search=react
/blogs?category=mongodb
```

## Postman

Import `docs/BlogSphere_Postman.json` into Postman. Set `baseUrl` to
`http://localhost:5000/api/v1`, then log in and copy the JWT into `token`.
The collection includes the 50 required API routes from the capstone spec.

## Design tokens

All colors, font families, type sizes, spacing, radii, shadows and motion
values live as CSS custom properties on `:root` in
`client/src/styles/index.css`. Components only reference those variables, so
the palette and rhythm can be changed in one place.

