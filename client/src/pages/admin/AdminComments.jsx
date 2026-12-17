import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { timeAgo } from '../../utils/format.jsx';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import { IconShield, IconFlag } from '../../components/common/Icons';

export default function AdminComments() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      let res = await api.get('/admin/comments/flagged');
      setComments(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    load();
  }, []);

  async function dismiss(c) {
    setBusy(c._id);
    setMsg('');
    try {
      await api.patch(`/admin/comments/${c._id}/dismiss`);
      setComments(function (prev) {
        return prev.filter(function (x) {
          return x._id !== c._id;
        });
      });
      setMsg('Flag dismissed.');
    } catch (err) {
      setMsg('Error: ' + err.message);
    } finally {
      setBusy(null);
    }
  }

  async function remove(c) {
    if (!window.confirm('Delete this comment permanently?')) return;

    setBusy(c._id);
    setMsg('');
    try {
      await api.del(`/comments/${c._id}`);
      setComments(function (prev) {
        return prev.filter(function (x) {
          return x._id !== c._id;
        });
      });
      setMsg('Comment deleted.');
    } catch (err) {
      setMsg('Error: ' + err.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}
      <p className="muted small">Comments reported by readers. Dismiss the flag if it is fine, or delete the comment.</p>

      {loading && <LoadingSpinner label="Loading flagged comments…" />}
      {error && <ErrorMessage message={error} onRetry={load} />}
      {!loading && !error && comments.length === 0 && (
        <EmptyState icon={IconShield} title="Nothing to moderate" message="Flagged comments will appear here for review." />
      )}

      {!loading && !error && comments.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {comments.map((c) => (
            <div className="inquiry-card" key={c._id}>
              <header>
                <div className="flex gap-2" style={{ alignItems: 'center' }}>
                  <Avatar user={c.author} size="sm" />
                  <div>
                    <strong>{c.author?.name || 'Deleted user'}</strong>
                    <div className="muted small">
                      on {c.blog ? <Link to={`/blogs/${c.blog.slug}`}>“{c.blog.title}”</Link> : 'a deleted blog'}
                      {' · '}{timeAgo(c.createdAt)}
                    </div>
                  </div>
                </div>
                <span className="flag-note">
                  <IconFlag aria-hidden="true" />
                  <span>{c.flagReason ? `Flagged: ${c.flagReason}` : 'Flagged'}</span>
                </span>
              </header>
              <p>{c.content}</p>
              <div className="row-actions">
                <button type="button" className="btn btn-sm btn-outline" disabled={busy === c._id} onClick={() => dismiss(c)}>
                  Dismiss flag
                </button>
                <button type="button" className="btn btn-sm btn-danger" disabled={busy === c._id} onClick={() => remove(c)}>
                  Delete comment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
