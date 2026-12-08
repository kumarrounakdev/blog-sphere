export const topics = ['JavaScript', 'React', 'Node.js', 'MongoDB', 'CSS', 'Career'];

export const authors = [
  {
    _id: 'u1',
    name: 'Rounak Kumar',
    role: 'Full-stack developer',
    joinedAt: '2025-08-14T00:00:00.000Z',
    bio: 'Writes about React, rendering and the small decisions that keep front ends maintainable. Building BlogSphere as a capstone project.',
  },
  {
    _id: 'u2',
    name: 'Ananya Rao',
    role: 'Backend developer',
    joinedAt: '2025-09-02T00:00:00.000Z',
    bio: 'Backend-focused developer who enjoys data modelling and turning messy collections into useful reports.',
  },
  {
    _id: 'u3',
    name: 'Vikram Shah',
    role: 'Node.js engineer',
    joinedAt: '2025-10-18T00:00:00.000Z',
    bio: 'Node.js developer interested in API design, observability and boring architecture that survives contact with users.',
  },
  {
    _id: 'u4',
    name: 'Priya Nair',
    role: 'Front-end engineer',
    joinedAt: '2026-01-09T00:00:00.000Z',
    bio: 'Front-end engineer with a soft spot for layout systems, typography and CSS that does not fight back.',
  },
  {
    _id: 'u5',
    name: 'Arjun Mehta',
    role: 'Writer and mentor',
    joinedAt: '2025-11-21T00:00:00.000Z',
    bio: 'Career changer and mentor. Writes about the job hunt, interviews and learning in public.',
  },
  {
    _id: 'u6',
    name: 'Sneha Iyer',
    role: 'JavaScript developer',
    joinedAt: '2026-02-03T00:00:00.000Z',
    bio: 'JavaScript enthusiast exploring language features, functional patterns and readable code.',
  },
];

export const blogs = [
  {
    _id: '1',
    title: 'Why Every React Developer Should Understand the Render Cycle',
    slug: 'understand-the-react-render-cycle',
    excerpt:
      'State updates feel magic until they do not. Here is the mental model that finally made re-renders predictable for me.',
    coverImage: '/covers/react.svg',
    category: { name: 'React', slug: 'react' },
    author: { _id: 'u1', name: 'Rounak Kumar' },
    publishedAt: '2026-12-05T09:30:00.000Z',
    viewsCount: 1284,
    likesCount: 87,
    featured: true,
    tags: ['react', 'rendering', 'performance'],
    content:
      'Every React component is a function that returns UI for the current state. When state changes, React calls that function again and compares the result with the previous tree. Understanding that loop removes most of the mystery around re-renders.\n\nA render is not the same thing as a DOM update. React may render a component several times and still leave the browser untouched if the output is identical. The expensive part is usually the work you do inside the component body, not React itself.\n\nOnce that clicked, I started asking different questions. Is this value derived from state? Can it be computed during render instead of stored? The render cycle stopped feeling like magic and started feeling like a predictable pipeline.',
  },
  {
    _id: '2',
    title: 'A Practical Guide to MongoDB Aggregation Pipelines',
    slug: 'mongodb-aggregation-pipelines',
    excerpt:
      'Match, group, look up and project: the four stages that cover most real reporting queries, explained with examples.',
    coverImage: '/covers/mongodb.svg',
    category: { name: 'MongoDB', slug: 'mongodb' },
    author: { _id: 'u2', name: 'Ananya Rao' },
    publishedAt: '2026-12-03T06:15:00.000Z',
    viewsCount: 964,
    likesCount: 54,
    featured: false,
    tags: ['mongodb', 'aggregation', 'backend'],
    content:
      'Most reporting queries start with a filter and end with a shape. The aggregation pipeline gives you both: $match narrows the documents, and $project decides which fields survive to the response.\n\nThe stage that pays for itself is $group. Counting posts per category or averaging reading time per author is a single stage, not a loop in application code. Pair it with $sort and you have a leaderboard without pulling every document into Node.\n\n$lookup joins another collection, but use it deliberately. Joins are powerful and easy to overuse. If a query needs three lookups to render one card, that is a signal that the schema or the endpoint should be simplified.',
  },
  {
    _id: '3',
    title: 'Designing REST APIs That Age Well',
    slug: 'designing-rest-apis-that-age-well',
    excerpt:
      'Versioning, consistent error shapes and boring endpoint names. Small decisions that save you from a painful rewrite.',
    coverImage: '/covers/nodejs.svg',
    category: { name: 'Node.js', slug: 'nodejs' },
    author: { _id: 'u3', name: 'Vikram Shah' },
    publishedAt: '2026-11-30T11:45:00.000Z',
    viewsCount: 2103,
    likesCount: 131,
    featured: false,
    tags: ['node', 'api', 'rest'],
    content:
      'The best API endpoints are boring. A resource name, a verb from HTTP and a predictable response shape beat clever URLs every time. When in doubt, copy the conventions of an API you already enjoy using.\n\nErrors deserve the same care as success responses. Return a stable JSON shape with a message and a machine-readable code, and let the HTTP status carry the category. Clients should never have to parse an HTML error page.\n\nVersioning is cheaper before launch than after. Prefix your routes, document the contract and treat breaking changes as a new version. Your future self will thank you when a mobile client is still on the old one.',
  },
  {
    _id: '4',
    title: 'CSS Grid Is Not Scary: A Visual Introduction',
    slug: 'css-grid-visual-introduction',
    excerpt:
      'Stop fighting float and flexbox for page layouts. A few grid properties handle the whole job.',
    coverImage: '/covers/css.svg',
    category: { name: 'CSS', slug: 'css' },
    author: { _id: 'u4', name: 'Priya Nair' },
    publishedAt: '2026-11-27T08:20:00.000Z',
    viewsCount: 1742,
    likesCount: 98,
    featured: false,
    tags: ['css', 'layout', 'frontend'],
    content:
      'Grid is two decisions: how many tracks you want and how content flows between them. Write grid-template-columns once, add a gap, and the browser handles the math that used to require clearfixes and magic numbers.\n\nResponsive grids are mostly media queries around that first decision. One column on a phone, two on a tablet, three on a laptop. The cards do not need to know; they just fill the tracks they are given.\n\nFlexbox is still the right tool for rows of buttons or a navbar. Reach for grid when you are placing things in two dimensions, and reach for flexbox when you are distributing things along one.',
  },
  {
    _id: '5',
    title: 'From Bootcamp to First Offer: What Actually Helped',
    slug: 'bootcamp-to-first-offer',
    excerpt:
      'Portfolio projects, mock interviews and a lot of rejections. An honest account of the six-month job hunt.',
    coverImage: '/covers/career.svg',
    category: { name: 'Career', slug: 'career' },
    author: { _id: 'u5', name: 'Arjun Mehta' },
    publishedAt: '2026-11-24T14:05:00.000Z',
    viewsCount: 3120,
    likesCount: 210,
    featured: false,
    tags: ['career', 'interviews', 'learning'],
    content:
      'I finished the bootcamp with a certificate and no idea how to talk about my work. The first month was applications without replies. The thing that changed was not a new framework; it was learning to explain the projects I already had.\n\nThree projects beat ten half-finished ones. I picked the app I understood best, wrote down every decision and rewrote the README until a stranger could run it. Interviewers asked about that project in every single call.\n\nMock interviews were uncomfortable and useful. Recording myself answering the same question five times was the fastest feedback loop I found. The offer arrived six months in, and the rejections were part of the process, not a verdict on the work.',
  },
  {
    _id: '6',
    title: 'Modern JavaScript Patterns Worth Learning in 2026',
    slug: 'modern-javascript-patterns-2026',
    excerpt:
      'Optional chaining, nullish coalescing, immutable array methods and modules: the patterns that keep code readable.',
    coverImage: '/covers/javascript.svg',
    category: { name: 'JavaScript', slug: 'javascript' },
    author: { _id: 'u6', name: 'Sneha Iyer' },
    publishedAt: '2026-11-21T10:00:00.000Z',
    viewsCount: 1458,
    likesCount: 76,
    featured: false,
    tags: ['javascript', 'patterns', 'frontend'],
    content:
      'Optional chaining is more than a shorter if statement. It makes missing data explicit at the exact point where it is read, instead of hiding a chain of guards three lines above.\n\nNullish coalescing fixes the classic bug where a valid zero or empty string gets replaced by a default. If you mean â€œonly when null or undefinedâ€, use ?? instead of ||.\n\nArray methods such as map, filter and toSorted keep transformations declarative. Chained calls read like a description of the data flow, and the original array stays untouched when you need it again.',
  },
];
