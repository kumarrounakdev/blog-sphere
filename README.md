# BlogSphere

A MERN-stack blogging platform where anyone can read, write and publish
articles. Built with MongoDB, Express, React and Node.js.

## Status

**Milestone 2 — React Router and public pages**

All public pages are live in the client and share one layout. Every navigation
is client-side: the URL changes without a full page reload. Content still comes
from a local dummy data set; the Express API and MongoDB arrive in the next
milestones.

| Route | Page | What it shows |
|---|---|---|
| `/` | Home | Hero, topic chips, latest article grid |
| `/blogs` | Blog listing | Every article, search and category filters from the URL |
| `/blogs/:slug` | Blog detail | Full article, byline, tags, related posts |
| `/authors/:id` | Author profile | Bio, join date, stats and that author's articles |
| `/about` | About | Project story, tech stack, roadmap, FAQ |
| `/contact` | Contact | Validated contact form with a success state |
| `*` | 404 | Friendly not-found page with recovery links |

## Milestone 1 recap

- Vite + React 18 client in `client/`
- Express workspace reserved in `server/`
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
└── server/                    # Express API (milestone 3)
```

## Routing

`main.jsx` wraps the app in `BrowserRouter`. `App.jsx` declares a single
parent route that renders `Layout`, and each page is a child route rendered
through `<Outlet />`. A small `ScrollToTop` helper resets scroll on navigation.

Search and category state live in the URL:

```text
/blogs?search=react
/blogs?category=mongodb
```

That keeps filters shareable and ready for the API-backed version in
milestone 8.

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

## Design tokens

All colors, font families, type sizes, spacing, radii, shadows and motion
values live as CSS custom properties on `:root` in
`client/src/styles/index.css`. Components only reference those variables, so
the palette and rhythm can be changed in one place.
