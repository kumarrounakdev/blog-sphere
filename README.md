# BlogSphere

A MERN-stack blogging platform where anyone can read, write and publish
articles. Built with MongoDB, Express, React and Node.js.

## Status

**Milestone 1 — Project setup and static UI**

- Vite + React client scaffolded in `client/`
- Express workspace reserved in `server/`
- Design tokens (colors, typography, spacing, radii, motion) defined in
  `client/src/styles/index.css`
- Navbar, Footer and BlogCard components built with dummy data
- Responsive layout verified at 375px, 768px and 1280px

## Project structure

```text
blogsphere/
├── client/                 # Vite + React front end
│   ├── public/             # static assets (covers, favicon)
│   └── src/
│       ├── components/     # layout and blog components
│       ├── data/           # dummy content for the static UI
│       ├── styles/         # index.css with design tokens
│       └── utils/          # formatting helpers
└── server/                 # Express API (added in milestone 3)
```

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
