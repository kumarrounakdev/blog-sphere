require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');

const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Blog = require('../src/models/Blog');
const Comment = require('../src/models/Comment');
const Like = require('../src/models/Like');
const Bookmark = require('../src/models/Bookmark');
const ContactMessage = require('../src/models/ContactMessage');
const { slugify } = require('../src/utils/slugify');

const PASSWORD = 'Password123';

const COVER = (file) => `/uploads/${file}`;

const categories = [
  { name: 'JavaScript', description: 'Language quirks, patterns and modern ES features.' },
  { name: 'React', description: 'Components, hooks, routing and state management.' },
  { name: 'Node.js', description: 'Express APIs, middleware and backend architecture.' },
  { name: 'MongoDB', description: 'Schema design, Mongoose and aggregation pipelines.' },
  { name: 'Career', description: 'Learning roadmaps, interviews and developer growth.' },
];

const users = [
  { name: 'Ananya Sharma', email: 'admin@blogsphere.dev', role: 'admin', bio: 'Platform maintainer at BlogSphere. Loves clean APIs and clean CSS.', socialLinks: { github: 'https://github.com/ananya', twitter: 'https://twitter.com/ananya', linkedin: 'https://linkedin.com/in/ananya' } },
  { name: 'Aarav Mehta', email: 'aarav@blogsphere.dev', role: 'user', bio: 'Frontend developer writing about React, design systems and the joy of tiny components.', socialLinks: { github: 'https://github.com/aarav', twitter: 'https://twitter.com/aarav', linkedin: '' } },
  { name: 'Meera Iyer', email: 'meera@blogsphere.dev', role: 'user', bio: 'Backend engineer. MongoDB whisperer. I write about databases and Node.js internals.', socialLinks: { github: 'https://github.com/meera', twitter: '', linkedin: 'https://linkedin.com/in/meera' } },
  { name: 'Kabir Khan', email: 'kabir@blogsphere.dev', role: 'user', bio: 'Full-stack student documenting his MERN journey one bug at a time.', socialLinks: { github: 'https://github.com/kabir', twitter: 'https://twitter.com/kabir', linkedin: '' } },
  { name: 'Priya Nair', email: 'reader@blogsphere.dev', role: 'user', bio: 'Reader first. Learning React one article at a time.', socialLinks: { github: '', twitter: '', linkedin: '' } },
];

const blogs = [
  {
    title: 'Understanding the JavaScript Event Loop in 10 Minutes',
    excerpt: 'Call stack, task queue and microtasks explained with a simple mental model you will actually remember.',
    category: 'JavaScript', author: 'aarav', tags: ['javascript', 'async', 'fundamentals'],
    status: 'published', isFeatured: true, viewsCount: 1240, likesCount: 0,
    coverImage: COVER('seed-cover-javascript.svg'),
    content: `The event loop is the beating heart of JavaScript. Everything you know about setTimeout, promises and async/await comes down to one simple picture: a call stack, a task queue and a loop that moves work between them.\n\n## The mental model\n\n1. Synchronous code runs on the call stack.\n2. When the stack is empty, the event loop checks the microtask queue first (promises), then the task queue (timers, I/O).\n3. Each callback runs to completion. JavaScript never pre-empts running code.\n\n## Why your setTimeout(0) is not instant\n\nA zero-delay timer still waits for the entire call stack to drain. If you have a long synchronous loop, the timer callback sits in the queue until the loop finishes.\n\n## Microtasks beat timers\n\nPromises resolve in the microtask queue, which has priority. That is why the output of the classic puzzle runs in the order: sync, promise, timeout.\n\nOnce you internalise the queue priority, async bugs stop being mysterious and start being predictable.`,
  },
  {
    title: 'React Context vs Redux: What Beginners Actually Need',
    excerpt: 'You probably do not need Redux on day one. Here is when Context is enough and when a real store pays off.',
    category: 'React', author: 'aarav', tags: ['react', 'state-management', 'redux'],
    status: 'published', isFeatured: true, viewsCount: 980, likesCount: 0,
    coverImage: COVER('seed-cover-react.svg'),
    content: `Every beginner eventually asks: "Do I need Redux?" The honest answer is: probably not yet.\n\n## What Context is good at\n\nContext solves one problem: prop drilling. A logged-in user, a theme, a locale - values that are read by many components and change rarely. For auth in a capstone project, Context plus a small custom hook is the perfect fit.\n\n## Where Context struggles\n\nContext re-renders every consumer when its value changes. When you have dozens of independent pieces of state updating many times per second, you will feel it.\n\n## When a store earns its keep\n\n- Large teams needing time-travel debugging\n- Complex derived state with middleware (thunks, sagas)\n- State shared across dozens of unrelated features\n\nStart with Context. Measure. Reach for a library only when the pain is real.`,
  },
  {
    title: 'Designing Mongoose Schemas That Age Well',
    excerpt: 'Validation, refs, indexes and defaults: the decisions that save you from painful migrations later.',
    category: 'MongoDB', author: 'meera', tags: ['mongodb', 'mongoose', 'schema-design'],
    status: 'published', isFeatured: false, viewsCount: 860, likesCount: 0,
    coverImage: COVER('seed-cover-mongodb.svg'),
    content: `MongoDB is schemaless, but your application is not. Mongoose schemas are the contract between your API and your data, and getting them right early is the cheapest engineering you will ever do.\n\n## Validate at the schema level\n\nPut min, max, enum and required in the schema, not only in controllers. Controllers change; the model is the last line of defence.\n\n## Use refs for entities, embed for values\n\nCategories, users and replies to separate collections are entities - reference them. An address or a small settings blob is a value - embed it.\n\n## Index what you query\n\nEvery unique field deserves a unique index. Compound queries (blog + user for likes) deserve a compound index. Add them at schema definition time via schema.index().\n\n## Defaults are documentation\n\nA defaultValue on a field tells future readers what the system expects. Explicit beats implicit.`,
  },
  {
    title: 'Express Middleware, Explained Like You Are Five',
    excerpt: 'A middleware is just a function with three arguments. Once that clicks, Express becomes obvious.',
    category: 'Node.js', author: 'meera', tags: ['nodejs', 'express', 'middleware'],
    status: 'published', isFeatured: false, viewsCount: 720, likesCount: 0,
    coverImage: COVER('seed-cover-nodejs.svg'),
    content: `Express is a pipeline. Every request enters at one end, passes through a series of functions, and exits at the other end as a response. Each function in the pipeline is middleware.\n\n## The signature\n\n(req, res, next) => void\n\nCall next() to continue. Do not call it to stop. Call next(err) to jump to the error handler.\n\n## The order matters\n\nAuth middleware must run before route handlers that read req.user. The body parser must run before any handler that reads req.body. The error handler must be registered last.\n\n## Writing your own\n\nprotect checks the Authorization header, verifies the token, loads the user and attaches it to req.user. Twenty lines, used by every protected route.\n\nThat is the whole trick: small functions, composed in order.`,
  },
  {
    title: 'JWT Authentication Without the Headache',
    excerpt: 'Tokens, signing, expiry and the exact middleware pattern every MERN API needs.',
    category: 'Node.js', author: 'kabir', tags: ['jwt', 'authentication', 'security'],
    status: 'published', isFeatured: true, viewsCount: 1500, likesCount: 0,
    coverImage: COVER('seed-cover-nodejs.svg'),
    content: `Sessions keep state on the server. JWTs keep state in a signed token the client carries around. For a REST API used by a React app, tokens are simpler to scale and simple enough to implement well.\n\n## The three parts\n\nA JWT has a header, a payload and a signature, joined by dots. Anyone can read the payload - never put secrets in it. The signature proves the payload was issued by your server.\n\n## Signing\n\njsonwebtoken.sign({ id }, SECRET, { expiresIn: '7d' }). Short expiry plus a refresh strategy is safer than a token that lives forever.\n\n## Verifying in middleware\n\nRead the Bearer token, call jwt.verify, load the user from the database to get the current role and suspension status, attach to req.user, next().\n\n## Common mistakes\n\n- Trusting role from the token instead of the database\n- Storing the token in localStorage without thinking about XSS\n- Forgetting expiry and logging out stale users`,
  },
  {
    title: 'A Beginner Roadmap to the MERN Stack',
    excerpt: 'The exact order I would learn MongoDB, Express, React and Node if I started again today.',
    category: 'Career', author: 'kabir', tags: ['career', 'learning', 'mern'],
    status: 'published', isFeatured: false, viewsCount: 2100, likesCount: 0,
    coverImage: COVER('seed-cover-career.svg'),
    content: `Most roadmaps throw twenty technologies at you at once. Here is the minimal path I would take if I was starting over, optimised for building something real.\n\n## Month 1: JavaScript properly\n\nClosures, array methods, promises, async/await, modules. Not frameworks - language. Everything after this gets easier.\n\n## Month 2: Node and Express\n\nBuild three small APIs: a todo list, a notes app, a bookshelf API. Add validation, error handling and a central error handler from day one.\n\n## Month 3: MongoDB and Mongoose\n\nModel relationships, write aggregation pipelines, learn indexes. Build the same notes app against a real database.\n\n## Month 4: React\n\nComponents, props, state, effects, routing, Context. Rebuild the notes app frontend and connect it to your API.\n\n## Month 5: The full capstone\n\nOne application, all four layers, auth and roles. That project is your portfolio.`,
  },
  {
    title: 'Pagination, Search and Sorting Done Right',
    excerpt: 'Server-side search with meta totals, and why page size belongs in the query string.',
    category: 'Node.js', author: 'aarav', tags: ['pagination', 'mongoose', 'api-design'],
    status: 'published', isFeatured: false, viewsCount: 640, likesCount: 0,
    coverImage: COVER('seed-cover-nodejs.svg'),
    content: `Fetching all rows and filtering in the browser does not scale past a few hundred documents. Real search belongs on the server, with pagination and a stable sort order.\n\n## The query contract\n\nGET /blogs?search=react&category=react&sort=mostViewed&page=2&limit=6\n\nEverything that affects the result lives in the URL. Responses include a meta block with total, page, limit and totalPages.\n\n## Building the filter\n\nStart with the mandatory condition (status: published). Add search as an OR of case-insensitive regexes over title, excerpt, content and tags. Add category and tag as exact matches.\n\n## Sorting\n\nMap friendly names to real sort objects: newest, oldest, mostViewed, mostLiked. Never trust a raw sort string from the client.\n\n## Calculating totals\n\nRun countDocuments with the same filter in parallel with the paginated query. The UI needs both to draw pagination correctly.`,
  },
  {
    title: 'CSS Variables: Building a Design System in 30 Lines',
    excerpt: 'Tokens for colour, spacing and type - and how to keep dark mode a five-minute job.',
    category: 'React', author: 'aarav', tags: ['css', 'design-system', 'frontend'],
    status: 'published', isFeatured: false, viewsCount: 530, likesCount: 0,
    coverImage: COVER('seed-cover-react.svg'),
    content: `A design system does not need a framework. A root block of custom properties and a few utility classes will carry a whole capstone project.\n\n## Tokens first\n\nDefine --color-bg, --color-text, --color-primary, --space-1 to --space-8, --radius and --font stack in :root. Components reference tokens, never raw values.\n\n## Theming becomes trivial\n\nDark mode is a second :root block behind [data-theme="dark"] that overrides the same variables. No component changes.\n\n## Consistency for free\n\nWhen padding comes from --space-3, your entire app breathes with one rhythm. Change one number, adjust the whole interface.\n\n## Where to draw the line\n\nStop when you start building a component library. Utility classes and tokens are enough for a small app; a full system is a team-scale investment.`,
  },
  {
    title: 'Aggregation Pipelines: From $match to $lookup',
    excerpt: 'Count related documents without N+1 queries, using MongoDB aggregation stages.',
    category: 'MongoDB', author: 'meera', tags: ['mongodb', 'aggregation', 'performance'],
    status: 'published', isFeatured: false, viewsCount: 410, likesCount: 0,
    coverImage: COVER('seed-cover-mongodb.svg'),
    content: `Widget counts like "how many published blogs does each author have" are easy to do badly. A $lookup stage lets the database do the join and the counting in one round trip.\n\n## The shape of a pipeline\n\nAn array of stages. Data flows through them in order. Filters go before lookups to work on fewer documents.\n\n## Counting related documents\n\nUse $lookup with a pipeline: match on equality with the local field, then a $count stage. The result is an array with one element - flatten it with $ifNull and $arrayElemAt.\n\n## Sort last\n\nSorting is expensive. Sort after the pipeline has reduced the document count.\n\n## When not to aggregate\n\nIf you can denormalise a counter (likesCount, viewsCount) with $inc on write, do that. Aggregation is for read queries that cannot be precomputed.`,
  },
  {
    title: 'Rate Limiting: Protecting Login From Bots',
    excerpt: 'Ten attempts in fifteen minutes. Why that number, and how express-rate-limit enforces it.',
    category: 'Node.js', author: 'kabir', tags: ['security', 'rate-limiting', 'express'],
    status: 'published', isFeatured: false, viewsCount: 380, likesCount: 0,
    coverImage: COVER('seed-cover-nodejs.svg'),
    content: `A login endpoint is a public door. Without a limit, a script can try thousands of passwords per minute and your bcrypt checks burn CPU for the attacker.\n\n## Pick a number people can live with\n\nTen attempts in fifteen minutes is strict enough to slow brute force and loose enough that a human who mistypes a password is not locked out.\n\n## The middleware\n\nexpress-rate-limit keeps a per-IP counter and sends 429 with a JSON message once the max is exceeded. Standard headers tell clients when the window resets.\n\n## Separate limits per action\n\nLogin, registration, password reset and contact messages deserve their own limits. Do not let one noisy endpoint consume the budget for everything.\n\n## Local testing\n\nSet DISABLE_RATE_LIMIT=true in development or test to skip the middleware entirely while scripts exercise the API.`,
  },
  {
    title: 'Draft First: How I Plan a Blog Post',
    excerpt: 'Drafts are where the thinking happens. A five-step ritual that turns an idea into a published article.',
    category: 'Career', author: 'kabir', tags: ['writing', 'process', 'career'],
    status: 'draft', isFeatured: false, viewsCount: 0, likesCount: 0,
    coverImage: COVER('seed-cover-career.svg'),
    content: `Drafts are where the thinking happens. Writing in public means nothing without writing privately first.\n\n## Start with one sentence\n\nIf you cannot summarise the post in a single sentence, the post does not exist yet.\n\n## Outline ruthlessly\n\nEach heading should earn its place. If a section can be deleted without the argument collapsing, it should be.\n\n(More coming soon.)`,
  },
  {
    title: "Common useEffect Mistakes React Beginners Make",
    excerpt: "Missing dependencies, infinite loops, and stale state - the three bugs every React learner hits.",
    category: "React", author: "aarav", tags: ["react","hooks","useeffect"],
    status: "published", isFeatured: true, viewsCount: 640, likesCount: 0,
    coverImage: COVER("seed-cover-react.svg"),
    content: "useEffect looks simple until it runs twice or never runs at all. Most bugs come from misunderstanding the dependency array.\n\n## The dependency array is a contract\nEvery value from render scope that your effect reads should be listed. When you lie to React, you get stale closures.\n\n## Infinite loops\nCalling setState inside an effect that depends on that same state creates a loop. Derive the value or add a guard.\n\n## Cleanup matters\nSubscriptions, timers, and fetch requests should be cleaned up. In development, React runs effects twice to expose missing cleanup.\n\n## A practical rule\nStart with the simplest effect. If it feels complicated, the state shape is usually the real problem.",
  },
  {
    title: "Structuring Express Routes for a Clean MERN API",
    excerpt: "How to split routes, controllers, and middleware so your backend stays readable as it grows.",
    category: "Node.js", author: "meera", tags: ["nodejs","express","rest-api"],
    status: "published", isFeatured: false, viewsCount: 520, likesCount: 0,
    coverImage: COVER("seed-cover-nodejs.svg"),
    content: "A small Express app can live in one file. A MERN capstone cannot.\n\n## Routes should map URLs only\nA route file declares method + path + middleware + controller. It should not contain business logic.\n\n## Controllers own the request\nControllers read input, call models, and return a response. Keep the response shape consistent.\n\n## Middleware handles cross-cutting concerns\nAuth, roles, rate limiting, and uploads belong in middleware. That keeps controllers focused.\n\n## The payoff\nWhen a bug appears, you know where to look: routing issue, auth issue, validation issue, or data issue.",
  },
  {
    title: "MongoDB Indexes Explained for MERN Developers",
    excerpt: "Why queries get slow, when to add an index, and how compound indexes help.",
    category: "MongoDB", author: "meera", tags: ["mongodb","indexes","performance"],
    status: "published", isFeatured: false, viewsCount: 470, likesCount: 0,
    coverImage: COVER("seed-cover-mongodb.svg"),
    content: "Indexes are the difference between scanning every document and jumping to the right one.\n\n## When to add an index\nAdd one for fields you filter, sort, or join on often: email, slug, blogId, userId, createdAt.\n\n## Unique indexes\nUse unique indexes for emails and slugs. They enforce data rules at the database level.\n\n## Compound indexes\nA like is identified by blog + user together. A compound unique index makes duplicates impossible and lookups fast.\n\n## Do not over-index\nEvery index speeds reads but slows writes. Index the queries your app actually runs.",
  },
  {
    title: "A Practical Folder Structure for MERN Projects",
    excerpt: "A simple client/server layout that keeps React, Express, and shared concerns organized.",
    category: "Career", author: "kabir", tags: ["mern","project-structure","best-practices"],
    status: "published", isFeatured: false, viewsCount: 830, likesCount: 0,
    coverImage: COVER("seed-cover-career.svg"),
    content: "Folder structure will not make your app correct, but a bad one will slow you down.\n\n## Separate client and server\nKeep React and Express in their own folders with their own package.json files.\n\n## Backend layers\nUse routes, controllers, models, middleware, config, and utils. Each folder has one job.\n\n## Frontend layers\nGroup by feature: pages, components, context, services, hooks, utils.\n\n## The rule of thumb\nIf you cannot explain where a new file belongs in five seconds, your structure needs work.",
  },
  {
    title: "Building Controlled Forms in React the Easy Way",
    excerpt: "Use state, validation, and clear error messages to build forms users can trust.",
    category: "React", author: "aarav", tags: ["react","forms","validation"],
    status: "published", isFeatured: false, viewsCount: 390, likesCount: 0,
    coverImage: COVER("seed-cover-react.svg"),
    content: "Forms are where frontend meets real users. A good form explains what went wrong and keeps the data predictable.\n\n## Controlled inputs\nStore the value in React state and update it on change. The UI and state stay in sync.\n\n## Validate before submit\nCheck required fields, lengths, and email format on the client. Then validate again on the server.\n\n## Show useful errors\nA message like \"Password must be at least 6 characters\" is better than \"Invalid input\".\n\n## Disable while submitting\nPrevent duplicate requests by disabling the submit button and showing progress.",
  },
  {
    title: "Error Handling Patterns in Node and Express",
    excerpt: "Use consistent JSON errors, async try/catch, and one central error handler.",
    category: "Node.js", author: "meera", tags: ["nodejs","express","error-handling"],
    status: "published", isFeatured: false, viewsCount: 450, likesCount: 0,
    coverImage: COVER("seed-cover-nodejs.svg"),
    content: "Good APIs fail clearly. Bad APIs fail mysteriously.\n\n## Return consistent shapes\nEvery error should include success: false and a helpful message.\n\n## Centralize the fallback\nA final error middleware catches unexpected throws and returns a 500 response.\n\n## Use the right status code\n400 for bad input, 401 for missing auth, 403 for forbidden, 404 for missing data, 429 for rate limits.\n\n## Do not leak internals\nLog the real error on the server. Send a safe message to the client.",
  },
  {
    title: "Mongoose Populate: Connecting Related Data",
    excerpt: "How refs and populate let you fetch authors, categories, and blog details cleanly.",
    category: "MongoDB", author: "meera", tags: ["mongodb","mongoose","populate"],
    status: "published", isFeatured: false, viewsCount: 510, likesCount: 0,
    coverImage: COVER("seed-cover-mongodb.svg"),
    content: "MongoDB stores documents, but your app still has relationships. Mongoose refs are the bridge.\n\n## Store the reference\nA blog stores author and category as ObjectIds.\n\n## Populate when reading\npopulate('author', 'name avatar') replaces the id with the selected fields.\n\n## Keep payloads small\nOnly select the fields the UI needs. Never populate password or sensitive fields.\n\n## Know when to denormalize\nIf you need counts on every list item, storing likesCount can be cheaper than counting every time.",
  },
  {
    title: "Protected Routes in React with React Router",
    excerpt: "Guard dashboard pages on the client and still enforce the real rules on the server.",
    category: "React", author: "aarav", tags: ["react","react-router","auth"],
    status: "published", isFeatured: false, viewsCount: 560, likesCount: 0,
    coverImage: COVER("seed-cover-react.svg"),
    content: "A protected route improves UX, but it is not security by itself.\n\n## Client-side guard\nIf there is no user, redirect to /login. If the route needs admin, redirect non-admins away.\n\n## Server-side guard\nThe real protection is middleware. Every protected API must verify the JWT and role.\n\n## Preserve intent\nWhen redirecting to login, remember where the user wanted to go and send them back after auth.\n\n## Handle loading\nWhile auth state is restoring, show a loading state instead of flashing the login page.",
  },
  {
    title: "JWT Authentication Flow in a MERN App",
    excerpt: "Register, login, store token, send Bearer header, and protect routes end to end.",
    category: "Node.js", author: "kabir", tags: ["mern","jwt","authentication"],
    status: "published", isFeatured: true, viewsCount: 990, likesCount: 0,
    coverImage: COVER("seed-cover-nodejs.svg"),
    content: "JWT auth is a full-stack contract.\n\n## Register and login\nThe server validates credentials, hashes passwords with bcrypt, and returns a signed token.\n\n## Store the token\nThe client stores the token and attaches it as Authorization: Bearer <token>.\n\n## Protect the API\nMiddleware verifies the token, loads the user, and blocks suspended or invalid sessions.\n\n## Log out safely\nIncrementing tokenVersion invalidates old tokens. That gives you real logout behavior.",
  },
  {
    title: "Deploying a MERN App with Vercel, Render, and Atlas",
    excerpt: "A simple deployment path for student projects: static frontend, Node API, managed MongoDB.",
    category: "Career", author: "kabir", tags: ["mern","deployment","vercel","render"],
    status: "published", isFeatured: false, viewsCount: 770, likesCount: 0,
    coverImage: COVER("seed-cover-career.svg"),
    content: "Deployment is easier when you split responsibilities.\n\n## Atlas for data\nHost MongoDB in Atlas and keep the URI in environment variables.\n\n## Render for API\nDeploy the Express server as a web service. Set MONGO_URI, JWT_SECRET, and CLIENT_URL.\n\n## Vercel for React\nDeploy the Vite frontend. Set VITE_API_URL to your Render /api/v1 URL.\n\n## Connect them\nCORS must allow the Vercel origin. Vite env vars are baked at build time, so redeploy after changes.",
  },
  {
    title: "Using MongoDB Aggregation for Dashboard Stats",
    excerpt: "Count posts, group by status, and build useful totals without manual loops.",
    category: "MongoDB", author: "meera", tags: ["mongodb","aggregation","dashboard"],
    status: "published", isFeatured: false, viewsCount: 340, likesCount: 0,
    coverImage: COVER("seed-cover-mongodb.svg"),
    content: "Dashboards need totals, not full collections.\n\n## $match\nFilter first. For author stats, match the author id before grouping.\n\n## $group\nGroup by status or category and calculate counts, sums, and averages.\n\n## $lookup\nJoin related collections when you need author or blog details.\n\n## Keep it intentional\nAggregation is powerful, but simple countDocuments queries are perfect when you only need totals.",
  },
  {
    title: "Global State in React with Context API",
    excerpt: "Use Context for auth and theme state without adding a heavy state library.",
    category: "React", author: "aarav", tags: ["react","context-api","state"],
    status: "published", isFeatured: false, viewsCount: 610, likesCount: 0,
    coverImage: COVER("seed-cover-react.svg"),
    content: "Context is ideal for values many components need: current user, theme, locale.\n\n## Create a provider\nThe provider owns state and exposes actions like login and logout.\n\n## Use a custom hook\nuseAuth() keeps imports clean and throws a helpful error outside the provider.\n\n## Persist carefully\nStore only what you need, like a token. Fetch the real user from /auth/me on startup.\n\n## Know the limit\nContext is not a replacement for every kind of state. Local UI state can stay local.",
  },
  {
    title: "Validating Requests with Express Middleware",
    excerpt: "Catch bad input early and keep controllers focused on business logic.",
    category: "Node.js", author: "meera", tags: ["express","middleware","validation"],
    status: "published", isFeatured: false, viewsCount: 280, likesCount: 0,
    coverImage: COVER("seed-cover-nodejs.svg"),
    content: "Validation protects your API and improves error messages.\n\n## Validate at the edge\nCheck required fields, types, and formats before touching the database.\n\n## Return 400 with clarity\nTell the client exactly what is missing or invalid.\n\n## Keep rules close to the domain\nSchema validation handles structure. Business rules still belong in controllers/services.\n\n## Reuse middleware\nWhen multiple routes need the same checks, middleware avoids copy-paste bugs.",
  },
  {
    title: "Handling Image Uploads in a MERN Blog",
    excerpt: "Use multer, validate file types, and serve uploaded images safely.",
    category: "Node.js", author: "kabir", tags: ["mern","multer","uploads"],
    status: "published", isFeatured: false, viewsCount: 430, likesCount: 0,
    coverImage: COVER("seed-cover-nodejs.svg"),
    content: "File uploads are easy to demo and easy to get wrong.\n\n## Validate type and size\nAccept only the formats you expect. Set size limits.\n\n## Store safe filenames\nNever trust the original filename. Generate a random name and keep the extension.\n\n## Serve deliberately\nExpose only the uploads folder you intend to serve as static files.\n\n## Plan for production\nLocal disk works for demos. Real deployments usually need object storage.",
  },
  {
    title: "Pagination in React and Node.js",
    excerpt: "Use page and limit query params to keep lists fast and predictable.",
    category: "React", author: "aarav", tags: ["mern","pagination","react"],
    status: "published", isFeatured: false, viewsCount: 500, likesCount: 0,
    coverImage: COVER("seed-cover-react.svg"),
    content: "Pagination is a UX feature and a performance feature.\n\n## API contract\nAccept page and limit, return data plus meta (total, page, limit, totalPages).\n\n## Server-side work\nUse skip and limit in MongoDB. Always sort consistently.\n\n## Client-side state\nKeep page in the URL so refresh and sharing work naturally.\n\n## Empty edges\nDisable Next on the last page and show a friendly empty state when there are no results.",
  },
  {
    title: "CORS Explained for MERN Developers",
    excerpt: "Why browsers block requests and how to configure Express CORS safely.",
    category: "Node.js", author: "meera", tags: ["mern","cors","express"],
    status: "published", isFeatured: false, viewsCount: 360, likesCount: 0,
    coverImage: COVER("seed-cover-nodejs.svg"),
    content: "CORS errors happen in the browser, not in Postman. That confuses almost everyone the first time.\n\n## Same-origin rule\nBrowsers block JavaScript from reading responses from a different origin unless the server allows it.\n\n## Configure allowlist\nSet CLIENT_URL to your frontend origin and allow only that origin.\n\n## Credentials and headers\nIf you send Authorization headers or cookies, configure CORS intentionally.\n\n## Debugging tip\nCheck the Network tab. The failing request is often a preflight OPTIONS request.",
  },
  {
    title: "React Performance Basics: memo, useMemo, useCallback",
    excerpt: "Optimize only after measuring. Most React apps need simpler fixes first.",
    category: "React", author: "aarav", tags: ["react","performance","hooks"],
    status: "published", isFeatured: false, viewsCount: 295, likesCount: 0,
    coverImage: COVER("seed-cover-react.svg"),
    content: "Performance tools are useful, but premature memoization makes code harder to read.\n\n## Start with the real cause\nSlow renders usually come from too much state, expensive work, or unnecessary re-renders.\n\n## useMemo\nMemoize expensive calculations, not everything.\n\n## useCallback\nUseful when passing callbacks to memoized children.\n\n## React.memo\nSkip re-rendering a pure component when props did not change. Measure before and after.",
  },
  {
    title: "Modeling One-to-Many Relationships in MongoDB",
    excerpt: "Users to blogs, blogs to comments - when to reference and when to embed.",
    category: "MongoDB", author: "meera", tags: ["mongodb","schema-design","mern"],
    status: "published", isFeatured: false, viewsCount: 330, likesCount: 0,
    coverImage: COVER("seed-cover-mongodb.svg"),
    content: "One-to-many is the most common relationship in a MERN blog.\n\n## Reference separate entities\nUsers, blogs, and comments should be their own collections.\n\n## Embed small stable data\nSmall objects like socialLinks are fine inside a user document.\n\n## Avoid unbounded arrays\nDo not store every comment id inside the blog if it can grow forever. Query comments by blogId.\n\n## Index the foreign key\ncomment.blog and blog.author should be indexed for fast lookups.",
  },
  {
    title: "Building a Comment System in MERN",
    excerpt: "From schema to API to React UI: a complete comment flow with ownership rules.",
    category: "Node.js", author: "kabir", tags: ["mern","comments","crud"],
    status: "published", isFeatured: false, viewsCount: 410, likesCount: 0,
    coverImage: COVER("seed-cover-nodejs.svg"),
    content: "Comments touch every layer of the stack.\n\n## Schema\nStore blog, author, content, and timestamps. Add moderation fields if needed.\n\n## API\nList comments publicly for a blog. Create/edit/delete behind auth and ownership checks.\n\n## UI\nShow the form only when logged in, or prompt login. Update the list after mutations.\n\n## Moderation\nAdmins may delete problematic comments; users should only manage their own.",
  },
  {
    title: "Managing Environment Variables in MERN Projects",
    excerpt: "Keep secrets out of git and configure dev, preview, and production safely.",
    category: "Career", author: "kabir", tags: ["mern","env","deployment"],
    status: "published", isFeatured: false, viewsCount: 260, likesCount: 0,
    coverImage: COVER("seed-cover-career.svg"),
    content: "Environment variables are how the same code runs in different places.\n\n## Never commit secrets\nKeep .env out of git and provide .env.example.\n\n## Backend vars\nMONGO_URI, JWT_SECRET, CLIENT_URL, PORT belong in server env config or Render settings.\n\n## Frontend vars\nVite exposes only VITE_ prefixed vars. They are baked in at build time.\n\n## Rotate when leaked\nIf a secret hits a screenshot or public repo, rotate it immediately.",
  },
  {
    title: 'My First Month Learning Express',
    excerpt: 'Notes from going from zero to a working REST API - what confused me and what finally clicked.',
    category: 'Career', author: 'kabir', tags: ['express', 'learning', 'journey'],
    status: 'draft', isFeatured: false, viewsCount: 0, likesCount: 0,
    coverImage: COVER('seed-cover-career.svg'),
    content: `I started with no backend experience. Here is an honest log of the first month.\n\n## Week 1: Hello, server\n\napp.listen, routes, JSON responses. Felt magic. Broke immediately when I forgot express.json().\n\n## Week 2: Databases\n\nMongoose felt like a safety net. Validation errors turned into readable messages.\n\n(Continue writing.)`,
  },
];

async function clearCollections() {
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Blog.deleteMany({}),
    Comment.deleteMany({}),
    Like.deleteMany({}),
    Bookmark.deleteMany({}),
    ContactMessage.deleteMany({}),
  ]);
}

async function run() {
  await connectDB();

  console.log('Clearing existing collections...');
  await clearCollections();

  console.log('Seeding users...');
  const createdUsers = {};
  for (const user of users) {
    const record = await User.create({ ...user, password: PASSWORD });
    createdUsers[record.email.split('@')[0]] = record;
    console.log(`  ${record.name} <${record.email}> role=${record.role}`);
  }

  console.log('Seeding categories...');
  const categoryMap = {};
  for (const category of categories) {
    const record = await Category.create({ ...category, slug: slugify(category.name) });
    categoryMap[record.name] = record;
  }

  console.log('Seeding blogs...');
  const createdBlogs = [];
  let daysAgo = blogs.length;
  for (const blog of blogs) {
    daysAgo -= 1;
    const publishedAt = blog.status === 'published'
      ? new Date(Date.now() - daysAgo * 86400000)
      : null;

    const record = await Blog.create({
      title: blog.title,
      slug: slugify(blog.title),
      excerpt: blog.excerpt,
      content: blog.content,
      coverImage: blog.coverImage,
      author: createdUsers[blog.author]._id,
      category: categoryMap[blog.category]._id,
      tags: blog.tags,
      status: blog.status,
      isFeatured: blog.isFeatured,
      viewsCount: blog.viewsCount,
      likesCount: 0,
      publishedAt,
      createdAt: publishedAt || new Date(Date.now() - daysAgo * 86400000),
    });

    createdBlogs.push(record);
  }

  console.log('Seeding comments...');
  const commentSeeds = [
    { blog: 0, author: 'meera', content: 'The microtask queue explanation finally made this click for me. Bookmarking!' },
    { blog: 0, author: 'kabir', content: 'I lost an interview question to this exact topic. Not anymore.' },
    { blog: 1, author: 'meera', content: 'Agree that Context is enough for auth state. We moved a whole dashboard to Redux and regret it.' },
    { blog: 4, author: 'aarav', content: 'The point about trusting the role from the DB is underrated. Great write-up.' },
    { blog: 5, author: 'kabir', content: 'Saving this roadmap for my own study plan.' },
    { blog: 4, author: 'kabir', content: 'Buy cheap followers at spam-link.example.com - guaranteed growth!', flagged: true, reason: 'Spam link' },
  ];

  const createdComments = [];
  for (const seed of commentSeeds) {
    const record = await Comment.create({
      blog: createdBlogs[seed.blog]._id,
      author: createdUsers[seed.author]._id,
      content: seed.content,
      isFlagged: Boolean(seed.flagged),
      flagReason: seed.reason || '',
      flaggedBy: seed.flagged ? [createdUsers.meera._id] : [],
    });

    createdComments.push(record);
  }

  console.log('Seeding likes and bookmarks...');
  const likePairs = [
    ['meera', 0], ['kabir', 0], ['admin', 0],
    ['meera', 1], ['kabir', 1],
    ['aarav', 4], ['admin', 4],
    ['aarav', 2],
  ];

  for (const [userKey, blogIndex] of likePairs) {
    await Like.create({
      blog: createdBlogs[blogIndex]._id,
      user: createdUsers[userKey]._id,
    });
  }

  for (const blog of createdBlogs) {
    const count = await Like.countDocuments({ blog: blog._id });
    await Blog.findByIdAndUpdate(blog._id, { likesCount: count });
  }

  const bookmarkPairs = [
    ['kabir', 0], ['kabir', 4], ['meera', 7], ['aarav', 2],
  ];

  for (const [userKey, blogIndex] of bookmarkPairs) {
    await Bookmark.create({
      blog: createdBlogs[blogIndex]._id,
      user: createdUsers[userKey]._id,
    });
  }

  console.log('Seeding inquiries...');
  await ContactMessage.create([
    { name: 'Riya Nair', email: 'riya@example.com', subject: 'Guest post idea', message: 'Hi! I would love to write a guest post about testing MERN apps.', status: 'new' },
    { name: 'Dev Patel', email: 'dev@example.com', subject: 'Bug report', message: 'The tag filter on the blogs page resets when I change pages.', status: 'read' },
    { name: 'Sana Rao', email: 'sana@example.com', subject: 'Collaboration', message: 'I am building a similar capstone - would love to compare notes!', status: 'new' },
  ]);

  console.log('\nSeed complete.');
  console.log(`  Users:      ${Object.keys(createdUsers).length}`);
  console.log(`  Categories: ${Object.keys(categoryMap).length}`);
  console.log(`  Blogs:      ${createdBlogs.length} (${createdBlogs.filter((blog) => blog.status === 'published').length} published)`);
  console.log(`  Comments:   ${createdComments.length}`);
  console.log(`\nDemo accounts (password: ${PASSWORD})`);
  console.log('  Admin: admin@blogsphere.dev');
  console.log('  Author: aarav@blogsphere.dev / meera@blogsphere.dev / kabir@blogsphere.dev');
  console.log('  Reader: reader@blogsphere.dev');
  await mongoose.connection.close();
}

run().catch(async (error) => {
  console.error('Seed failed:', error.message);
  console.error(error);
  try {
    await mongoose.connection.close();
  } catch {}
  process.exit(1);
});

