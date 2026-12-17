import { useEffect, useState } from 'react';
import { mediaUrl } from '../services/api';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { formatDate } from '../utils/format.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import { IconBookmark } from '../components/common/Icons';

export default function Bookmarks() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      let res = await api.get('/bookmarks');
      setItems(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    load();
  }, []);

  async function remove(blogId) {
    setBusy(blogId);
    try {
      await api.del(`/bookmarks/${blogId}`);
      setItems(function (prev) {
        return prev.filter(function (i) {
          return i.blog?._id !== blogId;
        });
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="section-title">
          <div>
            <h1 style={{ marginBottom: 4 }}>Your bookmarks</h1>
            <p className="muted" style={{ margin: 0 }}>Saved articles to read later.</p>
          </div>
        </div>

        {loading && <LoadingSpinner label="Loading bookmarks…" />}
        {error && <ErrorMessage message={error} onRetry={load} />}

        {!loading && !error && items.length === 0 && (
          <EmptyState icon={IconBookmark} title="No bookmarks yet" message="Tap “Save” on any article to keep it here for later."
            actionLabel="Find something to read" actionTo="/blogs" />
        )}

        {!loading && !error && items.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {items.map(({ _id, blog, createdAt }) => (
              <div key={_id} className="card" style={{ display: 'grid', gridTemplateColumns: '140px 1fr auto', gap: 'var(--space-4)', padding: 'var(--space-3)', alignItems: 'center' }}>
                <img src={mediaUrl(blog.coverImage)} alt="" style={{ width: 140, height: 92, objectFit: 'cover', borderRadius: 8 }} onError={(e) => { e.currentTarget.style.opacity = 0.2; }} />
                <div style={{ minWidth: 0 }}>
                  <Link to={`/blogs/${blog.slug}`} style={{ fontWeight: 700, fontSize: '1.02rem' }}>{blog.title}</Link>
                  <p className="muted small" style={{ margin: '4px 0 0' }}>
                    {blog.author?.name} · {blog.category?.name} · saved {formatDate(createdAt)}
                  </p>
                </div>
                <button type="button" className="btn btn-sm btn-outline" disabled={busy === blog._id} onClick={() => remove(blog._id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
