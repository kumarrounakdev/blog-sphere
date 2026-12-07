import { useState } from 'react';

const links = [
  { label: 'Home', href: '#top', active: true },
  { label: 'Blogs', href: '#latest' },
  { label: 'Topics', href: '#topics' },
  { label: 'About', href: '/about' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  function close() {
    setOpen(false);
  }

  return (
    <header className="navbar" id="top">
      <div className="container navbar-inner">
        <a href="/" className="brand" onClick={close}>
          <span className="brand-mark" aria-hidden="true">B</span>
          BlogSphere
        </a>

        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main navigation">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`nav-link ${link.active ? 'active' : ''}`}
              onClick={close}
            >
              {link.label}
            </a>
          ))}
          <a href="/contact" className="nav-link" onClick={close}>Contact</a>
        </nav>

        <div className="nav-actions">
          <div className="nav-user">
            <a href="/login" className="btn btn-sm btn-ghost">Log in</a>
            <a href="/register" className="btn btn-sm btn-primary">Sign up</a>
          </div>
          <button
            type="button"
            className="icon-btn nav-burger"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
