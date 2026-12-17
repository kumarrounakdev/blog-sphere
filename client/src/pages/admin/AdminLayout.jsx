import { NavLink, Outlet } from 'react-router-dom';
import { IconChart, IconPen, IconUsers, IconTag, IconComment, IconMail } from '../../components/common/Icons';

const links = [
  { to: '/admin', label: 'Overview', icon: IconChart, end: true },
  { to: '/admin/blogs', label: 'Blogs', icon: IconPen },
  { to: '/admin/users', label: 'Users', icon: IconUsers },
  { to: '/admin/categories', label: 'Categories', icon: IconTag },
  { to: '/admin/comments', label: 'Comments', icon: IconComment },
  { to: '/admin/inquiries', label: 'Inquiries', icon: IconMail },
];

export default function AdminLayout() {
  return (
    <div className="page">
      <div className="container">
        <div className="section-title">
          <div>
            <span className="label">Admin only</span>
            <h1 style={{ margin: '8px 0 4px' }}>Admin dashboard</h1>
            <p className="muted" style={{ margin: 0 }}>Moderate content, users, categories and inquiries.</p>
          </div>
        </div>
        <div className="admin-shell">
          <nav className="admin-side" aria-label="Admin sections">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
                <l.icon /> {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="admin-main">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
