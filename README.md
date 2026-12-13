# BlogSphere

A MERN-stack blogging platform where anyone can read, write and publish
articles. Built with MongoDB, Express, React and Node.js.

## Status

**Milestone 7 — administration and moderation API**

The API now has an admin surface. The contact form stores inquiries that admins
triage through new, read and resolved. Admins see platform totals, search
users, change roles and suspend accounts, review and dismiss flagged comment
reports, and manage every author's blogs with a featured toggle and a delete
that cleans up engagement. Readers and authors are rejected from every
`/admin` route. The client still renders its public pages from the local dummy
data set; wiring it to the API comes later.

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

### Engagement rules

- **One per user** — a unique compound index on `blog + user` makes a second
  like or bookmark impossible, even if two requests race.
- **Counters** — liking increments `likesCount`; unliking decrements it and
  clamps at zero so a drifted counter cannot go negative.
- **Published only** — comments, likes and bookmarks all require a published
  blog. A draft answers `404` just like a missing post.
- **Comment edits** — only the author can edit, and every edit sets
  `isEdited`. Deletion is allowed for the author or an admin.
- **Flagging** — you cannot flag your own comment and only count once. The
  optional reason is trimmed to 200 characters and the flagger is recorded.
- **Per-user flags** — public list, recent, slug and id reads run
  `optionalAuth`. A valid token adds `isLiked` and `isBookmarked` to each blog;
  a missing or stale token simply means an anonymous read with no flags. The
  caller's own blog list carries the same flags.
- **Cleanup** — deleting a blog removes its comments, likes and bookmarks
  together, in parallel, before the blog row itself.

### Contact API

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| `POST` | `/inquiries` | Public | Submit the contact form |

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
| `PATCH` | `/admin/users/:id/role` | Move an account between reader, author and admin |
| `PATCH` | `/admin/users/:id/status` | Suspend or reactivate an account |
| `GET` | `/admin/comments/flagged` | Flagged comments with author and blog populated |
| `PATCH` | `/admin/comments/:id/dismiss` | Clear a report without deleting the comment |
| `GET` | `/admin/blogs?search=&status=` | Every author's blogs, drafts included |
| `PATCH` | `/admin/blogs/:id/feature` | Toggle the featured flag |
| `DELETE` | `/admin/blogs/:id` | Delete any blog and its engagement |
| `GET` | `/admin/inquiries?status=` | Contact messages plus the new-message count |
| `PATCH` | `/admin/inquiries/:id/status` | Move an inquiry through new, read and resolved |

### Administration rules

- **Self protection** — an admin cannot drop their own admin role or suspend
  their own account.
- **Suspension** — `protect` checks `isSuspended` on every request, so a
  suspended account loses access immediately even with a valid token.
- **Moderation** — dismissing a flag clears `isFlagged`, `flagReason` and
  `flaggedBy`, but keeps the comment itself for the discussion.
- **Featuring** — drafts cannot be featured; an admin must publish first.
- **Admin delete** — the admin path reuses the same engagement cascade as the
  author delete, so no orphan comments, likes or bookmarks remain.
- **Inquiries** — the public form only returns the new id; reading and triage
  stay behind the admin guard.

## Milestone 6 recap — engagement API

- `Comment`, `Like` and `Bookmark` models, with unique blog-and-user pairs for
  likes and bookmarks
- Comment create, read, edit, delete and flag plus `/comments/my`
- Like and unlike with `likesCount` maintenance, like status and a public
  likers list
- Bookmark save, remove, check and a populated saved list
- `optionalAuth` and `withUserFlags` adding `isLiked` and `isBookmarked` to
  public blog reads
- Cascade cleanup of comments, likes and bookmarks when a blog is deleted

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

## Milestone 5 recap — blog content API

- `Category` and `Blog` models with unique slugs, tag normalisation and a text
  index for search
- Category reads for everyone and admin-only create, rename and delete
- Blog create, update, delete, publish and unpublish for the author or an admin
- Drafts kept out of public reads and served through `/blogs/my/*` instead
- Search, category and tag filters, four sort orders and pagination
- Featured, trending, recent and related feeds plus atomic view counting
- Tag listing and a popularity ranking built from published blogs
- Dashboard totals for an author's drafts, published posts, views and likes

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
        │   ├── adminController.js    # stats, users, moderation, blogs
        │   ├── authController.js    # register, login, me, logout
        │   ├── blogController.js    # blog reads, writes and feeds
        │   ├── bookmarkController.js# saved blogs and status checks
        │   ├── categoryController.js# category reads and admin writes
        │   ├── commentController.js # comment reads, writes, flags
        │   ├── inquiryController.js # contact form and admin triage
        │   ├── likeController.js    # likes, status and likers
        │   └── tagController.js     # tag listing and popularity
        ├── middleware/
        │   ├── authMiddleware.js    # protect and optionalAuth
        │   ├── errorHandler.js      # JSON 404 and error handler
        │   └── roleMiddleware.js    # role-based access checks
        ├── models/
        │   ├── Blog.js        # article schema, tags and text index
        │   ├── Bookmark.js    # saved blog and user, unique pair
        │   ├── Category.js    # topic schema and findOrCreate
        │   ├── Comment.js     # comment content and moderation fields
        │   ├── ContactMessage.js # contact form and triage status
        │   ├── Like.js        # blog and user, unique pair
        │   └── User.js        # schema, hashing and safe output
        ├── routes/
        │   ├── adminRoutes.js # /api/v1/admin
        │   ├── authRoutes.js  # /api/v1/auth
        │   ├── blogRoutes.js  # /api/v1/blogs with comments and likes
        │   ├── bookmarkRoutes.js # /api/v1/bookmarks
        │   ├── categoryRoutes.js # /api/v1/categories
        │   ├── commentRoutes.js # /api/v1/comments
        │   ├── healthRoutes.js# GET /health probe
        │   ├── inquiryRoutes.js # /api/v1/inquiries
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
