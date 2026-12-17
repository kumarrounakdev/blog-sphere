import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { formatDate } from '../utils/format.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import { IconInbox, IconPen, IconPlus } from '../components/common/Icons';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState('published');
  const [blogs, setBlogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [actionMsg, setActionMsg] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      let blogsRes = await api.get('/blogs/my/all');
      let statsRes = await api.get('/blogs/my/stats');
      setBlogs(blogsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    load();
  }, []);

  useEffect(
    function () {
      if (location.state?.notice) {
        window.history.replaceState({}, '');
        let t = setTimeout(function () {
          setNotice('');
        }, 5000);
        return function () {
          clearTimeout(t);
        };
      }
      return undefined;
    },
    [location.state]
  );

  let published = blogs.filter(function (b) {
    return b.status === 'published';
  });
  let drafts = blogs.filter(function (b) {
    return b.status === 'draft';
  });

  let rows;
  if (tab === 'published') {
    rows = published;
  } else {
    rows = drafts;
  }

  async function act(blog, kind) {
    if (kind === 'delete' && !window.confirm(`Delete “${blog.title}” permanently?`)) {
      return;
    }

    setBusyId(blog._id);
    setActionMsg('');
    try {
      if (kind === 'publish') {
        await api.patch(`/blogs/${blog._id}/publish`);
        setActionMsg('Published!');
      } else if (kind === 'unpublish') {
        await api.patch(`/blogs/${blog._id}/unpublish`);
        setActionMsg('Moved to drafts.');
      } else if (kind === 'delete') {
        await api.del(`/blogs/${blog._id}`);
        setActionMsg('Deleted.');
      }
      await load();
    } catch (err) {
      setActionMsg('Error: ' + err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (!user) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState
            icon={IconPen}
            title="Please log in"
            message="Sign in to see your articles, drafts and stats."
            actionLabel="Log in"
            actionTo="/login"
          />
        </div>
      </div>
    );
  }

  if (loading) return <div className="page container"><LoadingSpinner label="Loading your dashboard…" /></div>;
  if (error) return <div className="page container"><ErrorMessage message={error} onRetry={load} /></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="section-title" style={{ flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ marginBottom: 4 }}>Your dashboard</h1>
            <p className="muted" style={{ margin: 0 }}>Manage your published posts and drafts.</p>
          </div>
          <Link to="/blogs/create" className="btn btn-primary"><IconPlus /> New blog</Link>
        </div>

        {notice && <div className="alert alert-success">{notice}</div>}
        {actionMsg && <div className={`alert ${actionMsg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{actionMsg}</div>}

        <div className="stat-grid">
          <div className="stat-card"><div className="stat-value">{stats.totalBlogs}</div><div className="stat-label">Total blogs</div></div>
          <div className="stat-card"><div className="stat-value">{stats.views}</div><div className="stat-label">Total views</div></div>
          <div className="stat-card"><div className="stat-value">{stats.likes}</div><div className="stat-label">Total likes</div></div>
          <div className="stat-card"><div className="stat-value">{stats.drafts}</div><div className="stat-label">Drafts</div></div>
        </div>

        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'published'} className={`tab ${tab === 'published' ? 'active' : ''}`} onClick={() => setTab('published')}>
            Published ({published.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'draft'} className={`tab ${tab === 'draft' ? 'active' : ''}`} onClick={() => setTab('draft')}>
            Drafts ({drafts.length})
          </button>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={tab === 'published' ? IconInbox : IconPen}
            title={tab === 'published' ? 'Nothing published yet' : 'No drafts yet'}
            message={tab === 'published' ? 'Publish a draft to see it here and on the public blog feed.' : 'Start an article and save it as a draft — only you can see it.'}
            actionLabel="Write a blog"
            actionTo="/blogs/create"
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Views</th>
                  <th>Likes</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b._id}>
                    <td>
                      <Link to={`/blogs/edit/${b._id}`} style={{ fontWeight: 600 }}>{b.title}</Link>
                      {b.isFeatured && <span className="badge badge-featured" style={{ marginLeft: 8 }}>Featured</span>}
                    </td>
                    <td className="muted">{b.category?.name}</td>
                    <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                    <td>{b.viewsCount}</td>
                    <td>{b.likesCount}</td>
                    <td className="muted small">{formatDate(b.updatedAt)}</td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/blogs/edit/${b._id}`} className="btn btn-sm btn-outline">Edit</Link>
                        {b.status === 'draft' ? (
                          <button type="button" className="btn btn-sm btn-success" disabled={busyId === b._id} onClick={() => act(b, 'publish')}>Publish</button>
                        ) : (
                          <>
                            <Link to={`/blogs/${b.slug}`} className="btn btn-sm btn-ghost">View</Link>
                            <button type="button" className="btn btn-sm btn-ghost" disabled={busyId === b._id} onClick={() => act(b, 'unpublish')}>Unpublish</button>
                          </>
                        )}
                        <button type="button" className="btn btn-sm btn-danger" disabled={busyId === b._id} onClick={() => act(b, 'delete')}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
