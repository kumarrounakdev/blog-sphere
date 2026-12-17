import { useEffect, useState } from 'react';
import { IconUsers, IconFile, IconPen, IconComment, IconMail, IconGrid } from '../../components/common/Icons';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError('');
    try {
      let res = await api.get('/admin/stats');
      setStats(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Loading stats…" />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  const cards = [
    { label: 'Total users', value: stats.totalUsers, icon: IconUsers },
    { label: 'Published blogs', value: stats.publishedBlogs, icon: IconFile },
    { label: 'Drafts', value: stats.drafts, icon: IconPen },
    { label: 'Comments', value: stats.comments, icon: IconComment },
    { label: 'New inquiries', value: stats.newInquiries, icon: IconMail },
    { label: 'All blogs', value: stats.totalBlogs, icon: IconGrid },
  ];

  return (
    <>
      <div className="stat-grid cols-3 fade-up">
        {cards.map((c) => (
          <div className="stat-card" key={c.label}>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>
      <div className="card card-body">
        <h3>Quick actions</h3>
        <div className="flex gap-3 wrap mt-4">
          <Link to="/admin/blogs" className="btn btn-outline">Review blogs</Link>
          <Link to="/admin/inquiries" className="btn btn-outline">Open inquiries {stats.newInquiries > 0 && <span className="badge badge-new">{stats.newInquiries} new</span>}</Link>
          <Link to="/admin/users" className="btn btn-outline">Manage users</Link>
          <Link to="/admin/categories" className="btn btn-outline">Manage categories</Link>
          <Link to="/admin/comments" className="btn btn-outline">Moderate comments</Link>
        </div>
      </div>
    </>
  );
}
