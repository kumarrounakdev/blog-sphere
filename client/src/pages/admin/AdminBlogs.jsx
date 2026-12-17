import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { formatDate } from '../../utils/format.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import { IconInbox } from '../../components/common/Icons';

export default function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      let params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      let url = '/admin/blogs';
      if (params.toString()) {
        url = url + '?' + params;
      }

      let res = await api.get(url);
      setBlogs(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(
    function () {
      load();
    },
    [statusFilter]
  );

  async function toggleFeature(blog) {
    setBusy(blog._id);
    setMsg('');
    try {
      let res = await api.patch(`/admin/blogs/${blog._id}/feature`);
      setBlogs(function (prev) {
        return prev.map(function (b) {
          if (b._id === blog._id) {
            return Object.assign({}, b, { isFeatured: res.data.isFeatured });
          }
          return b;
        });
      });
      setMsg(res.message);
    } catch (err) {
      setMsg('Error: ' + err.message);
    } finally {
      setBusy(null);
    }
  }

  async function remove(blog) {
    if (!window.confirm(`Force-delete “${blog.title}”? Comments, likes and bookmarks go with it.`)) {
      return;
    }

    setBusy(blog._id);
    setMsg('');
    try {
      await api.del(`/admin/blogs/${blog._id}`);
      setBlogs(function (prev) {
        return prev.filter(function (b) {
          return b._id !== blog._id;
        });
      });
      setMsg('Blog deleted.');
    } catch (err) {
      setMsg('Error: ' + err.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="flex between wrap gap-3" style={{ marginBottom: 'var(--space-4)' }}>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); load(); }}>
          <input className="form-input" placeholder="Search by title…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ minWidth: 220 }} />
          <button type="submit" className="btn btn-outline">Search</button>
        </form>
        <select className="form-select" style={{ maxWidth: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}
      {loading && <LoadingSpinner label="Loading blogs…" />}
      {error && <ErrorMessage message={error} onRetry={load} />}
      {!loading && !error && blogs.length === 0 && <EmptyState icon={IconInbox} title="No blogs match" message="Try clearing the filters." />}

      {!loading && !error && blogs.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Title</th><th>Author</th><th>Category</th><th>Status</th><th>Featured</th><th>Created</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {blogs.map((b) => (
                <tr key={b._id}>
                  <td style={{ maxWidth: 300 }}>
                    <Link to={`/blogs/${b.slug}`} style={{ fontWeight: 600 }}>{b.title}</Link>
                  </td>
                  <td className="muted small">{b.author?.name}<br />{b.author?.email}</td>
                  <td className="muted small">{b.category?.name}</td>
                  <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                  <td>{b.isFeatured ? <span className="badge badge-featured">Yes</span> : <span className="muted small">—</span>}</td>
                  <td className="muted small">{formatDate(b.createdAt)}</td>
                  <td>
                    <div className="row-actions">
                      <Link to={`/blogs/edit/${b._id}`} className="btn btn-sm btn-outline">Edit</Link>
                      <button type="button" className="btn btn-sm btn-outline" disabled={busy === b._id} onClick={() => toggleFeature(b)}>
                        {b.isFeatured ? 'Unfeature' : 'Feature'}
                      </button>
                      <button type="button" className="btn btn-sm btn-danger" disabled={busy === b._id} onClick={() => remove(b)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
