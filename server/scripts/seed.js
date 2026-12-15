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
  { name: 'Aarav Mehta', email: 'aarav@blogsphere.dev', role: 'author', bio: 'Frontend developer writing about React, design systems and the joy of tiny components.', socialLinks: { github: 'https://github.com/aarav', twitter: 'https://twitter.com/aarav', linkedin: '' } },
  { name: 'Meera Iyer', email: 'meera@blogsphere.dev', role: 'author', bio: 'Backend engineer. MongoDB whisperer. I write about databases and Node.js internals.', socialLinks: { github: 'https://github.com/meera', twitter: '', linkedin: 'https://linkedin.com/in/meera' } },
  { name: 'Kabir Khan', email: 'kabir@blogsphere.dev', role: 'author', bio: 'Full-stack student documenting his MERN journey one bug at a time.', socialLinks: { github: 'https://github.com/kabir', twitter: 'https://twitter.com/kabir', linkedin: '' } },
  { name: 'Priya Nair', email: 'reader@blogsphere.dev', role: 'reader', bio: 'Reader first. Learning React one article at a time.', socialLinks: { github: '', twitter: '', linkedin: '' } },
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
