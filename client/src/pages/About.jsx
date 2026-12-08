import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconPlus } from '../components/common/Icons';

const FAQS = [
  {
    q: 'What can I read right now?',
    a: 'Six sample articles across JavaScript, React, Node.js, MongoDB, CSS and career notes. Every article, author and topic page is browsable.',
  },
  {
    q: 'Can I write my own articles?',
    a: 'Not yet. Accounts and publishing arrive in the next milestones. The reading experience is the focus of this one.',
  },
  {
    q: 'How is the site built?',
    a: 'React 18 with Vite and React Router v6 on the client, styled with a small set of CSS custom properties. Express and MongoDB follow next.',
  },
];

function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <div className="card card-body">
      <h3>Frequently asked questions</h3>
      <div className="faq-list" style={{ marginTop: 'var(--space-3)' }}>
        {FAQS.map((item, index) => {
          const isOpen = open === index;
          return (
            <div key={item.q} className={`faq-item${isOpen ? ' open' : ''}`}>
              <button
                type="button"
                className="faq-q"
                onClick={() => setOpen(isOpen ? -1 : index)}
                aria-expanded={isOpen}
              >
                <span>{item.q}</span>
                <IconPlus />
              </button>
              <div className="faq-a">
                <p>{item.a}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function About() {
  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 860 }}>
        <span className="label">About the project</span>
        <h1>Stories from people learning in public</h1>
        <p className="text-soft" style={{ fontSize: '1.08rem', marginBottom: 'var(--space-5)' }}>
          BlogSphere is a full-stack blogging platform built as a MERN capstone.
          It starts as a reading experience: a home page, an archive, article
          pages, author profiles and a way to get in touch. Accounts, publishing
          and moderation join in the milestones that follow.
        </p>

        <div className="card card-body" style={{ marginBottom: 'var(--space-5)' }}>
          <h3>Built with</h3>
          <ul className="feature-list">
            <li><strong>React 18 + Vite</strong> — component-driven UI with a fast development loop</li>
            <li><strong>React Router v6</strong> — shared layout, nested routes and URL-driven filters</li>
            <li><strong>CSS custom properties</strong> — one token set for color, type, spacing and motion</li>
            <li><strong>Responsive first</strong> — the layout is checked at 375px, 768px and 1280px</li>
            <li><strong>Dummy data</strong> — realistic articles and authors until the API lands</li>
            <li><strong>Express + MongoDB</strong> — the server and database arrive in the next milestone</li>
          </ul>
        </div>

        <Faq />

        <div className="card card-body" style={{ marginTop: 'var(--space-5)' }}>
          <h3>What comes next</h3>
          <ul className="feature-list">
            <li>An Express API backed by MongoDB, with seeded categories and posts</li>
            <li>Accounts, JWT authentication and a writing dashboard</li>
            <li>Likes, comments, bookmarks, search and an admin area</li>
          </ul>
          <div className="flex gap-3 wrap mt-4">
            <Link to="/blogs" className="btn btn-primary">Start reading</Link>
            <Link to="/contact" className="btn btn-outline">Get in touch</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
