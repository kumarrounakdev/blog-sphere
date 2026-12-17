import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';
import Avatar from '../common/Avatar';
import { IconSun, IconMoon, IconMenu, IconClose } from '../common/Icons';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  let canWrite = false;
  if (user) {
    canWrite = true;
  }
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  function close() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();
    close();
    navigate('/');
  }

  function linkClass(info) {
    if (info.isActive) {
      return 'nav-link active';
    }
    return 'nav-link ';
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-mark" aria-hidden="true">B</span>
          BlogSphere
        </Link>

        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end className={linkClass} onClick={close}>Home</NavLink>
          <NavLink to="/blogs" className={linkClass} onClick={close}>Blogs</NavLink>
          <NavLink to="/about" className={linkClass} onClick={close}>About</NavLink>
          <NavLink to="/contact" className={linkClass} onClick={close}>Contact</NavLink>
          {user && canWrite && <NavLink to="/dashboard" className={linkClass} onClick={close}>Dashboard</NavLink>}
          {user && <NavLink to="/bookmarks" className={linkClass} onClick={close}>Bookmarks</NavLink>}
          {isAdmin && <NavLink to="/admin" className={linkClass} onClick={close}>Admin</NavLink>}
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
              <Link to="/profile" title="Your profile" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--ink)', textDecoration: 'none' }}>
                <Avatar user={user} size="sm" />
                <span className="small" style={{ fontWeight: 600, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name.split(' ')[0]}
                </span>
              </Link>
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
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
    </header>
  );
}
