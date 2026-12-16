import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';
import Avatar from '../common/Avatar';
import { IconClose, IconMenu, IconMoon, IconSun } from '../common/Icons';

const links = [
  { label: 'Home', to: '/', end: true },
  { label: 'Blogs', to: '/blogs' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  function close() {
    setOpen(false);
  }

  function linkClass({ isActive }) {
    return `nav-link ${isActive ? 'active' : ''}`;
  }

  async function handleLogout() {
    await logout();
    close();
    navigate('/');
  }

  return (
    <header className="navbar" id="top">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-mark" aria-hidden="true">B</span>
          BlogSphere
        </Link>

        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={linkClass}
              onClick={close}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title="Toggle theme"
          >
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>

          {user ? (
            <div className="nav-user">
              <span className="flex gap-2" style={{ alignItems: 'center' }} title={user.name}>
                <Avatar user={user} size="sm" />
                <span className="small" style={{ fontWeight: 600, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name.split(' ')[0]}
                </span>
              </span>
              <button type="button" className="btn btn-sm btn-outline" onClick={handleLogout}>Log out</button>
            </div>
          ) : (
            <div className="nav-user">
              <Link to="/login" className="btn btn-sm btn-ghost">Log in</Link>
              <Link to="/register" className="btn btn-sm btn-primary">Sign up</Link>
            </div>
          )}

          <button
            type="button"
            className="icon-btn nav-burger"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
    </header>
  );
}
