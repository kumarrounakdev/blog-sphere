import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { timeAgo } from '../../utils/format.jsx';
import Avatar from '../common/Avatar';
import { IconFlag } from '../common/Icons';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';

export default function CommentSection({ blogId }) {
  const { user, isAdmin } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [content, setContent] = useState('');
  const [posting, setPosting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [actionError, setActionError] = useState('');

  const [flagForm, setFlagForm] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      let res = await api.get(`/blogs/${blogId}/comments`, { auth: false });
      setComments(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    load();
  }, [blogId]);

  async function submit(e) {
    e.preventDefault();
    if (!content.trim()) return;

    setPosting(true);
    setActionError('');
    try {
      let res = await api.post(`/blogs/${blogId}/comments`, { content: content });
      setComments(function (prev) {
        let next = [res.data];
        for (let i = 0; i < prev.length; i++) {
          next.push(prev[i]);
        }
        return next;
      });
      setContent('');
    } catch (err) {
      setActionError(err.message);
    } finally {
      setPosting(false);
    }
  }

  async function saveEdit(id) {
    setActionError('');
    try {
      let res = await api.patch(`/comments/${id}`, { content: editText });
      setComments(function (prev) {
        return prev.map(function (c) {
          if (c._id === id) {
            return res.data;
          }
          return c;
        });
      });
      setEditingId(null);
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function submitFlag(id, reason) {
    setActionError('');
    try {
      await api.post(`/comments/${id}/flag`, { reason: reason });
      setComments(function (prev) {
        return prev.map(function (c) {
          if (c._id === id) {
            return Object.assign({}, c, { isFlagged: true });
          }
          return c;
        });
      });
      setFlagForm(null);
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this comment?')) return;

    setActionError('');
    try {
      await api.del(`/comments/${id}`);
      setComments(function (prev) {
        return prev.filter(function (c) {
          return c._id !== id;
        });
      });
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <section className="comments" aria-label="Comments">
      <h3>{comments.length} Comment{comments.length === 1 ? '' : 's'}</h3>

      {user ? (
        <form onSubmit={submit} className="mb-4">
          <label htmlFor="comment-input" className="form-label">Join the discussion</label>
          <textarea
            id="comment-input"
            className="form-textarea"
            placeholder="Share your thoughts…"
            value={content}
            maxLength={1000}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="flex between mt-4" style={{ alignItems: 'center' }}>
            <span className="small muted">{content.length}/1000</span>
            <button type="submit" className="btn btn-primary btn-sm" disabled={posting || !content.trim()}>
              {posting ? 'Posting…' : 'Post comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="alert alert-info">
          <Link to="/login">Log in</Link> to join the discussion.
        </div>
      )}

      {actionError && <div className="alert alert-error">{actionError}</div>}
      {loading && <LoadingSpinner label="Loading comments…" />}
      {error && <ErrorMessage message={error} onRetry={load} />}

      {!loading && !error && comments.length === 0 && (
        <p className="muted">No comments yet. Be the first to share your thoughts.</p>
      )}

      {comments.map((c) => {
        const canEdit = user && c.author?._id === user._id;
        const canDelete = user && (canEdit || isAdmin);
        return (
          <div className="comment" key={c._id}>
            <Avatar user={c.author} size="md" />
            <div className="comment-body">
              <div className="comment-head">
                <strong>{c.author?.name || 'Deleted user'}</strong>
                <time dateTime={c.createdAt}>{timeAgo(c.createdAt)}</time>
                {c.isEdited && <span className="muted" style={{ fontSize: '0.75rem' }}>(edited)</span>}
                {c.isFlagged && <span className="badge badge-draft" style={{ color: 'var(--danger)' }}>flagged</span>}
              </div>
              {editingId === c._id ? (
                <div>
                  <textarea className="form-textarea" style={{ minHeight: 70 }} value={editText} onChange={(e) => setEditText(e.target.value)} maxLength={1000} />
                  <div className="comment-actions">
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => saveEdit(c._id)}>Save</button>
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => setEditingId(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <p className="comment-text">{c.content}</p>
              )}
              {(canEdit || canDelete || (user && !canEdit && !c.isFlagged)) && editingId !== c._id && (
                <div className="comment-actions">
                  {canEdit && (
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => { setEditingId(c._id); setEditText(c.content); }}>
                      Edit
                    </button>
                  )}
                  {canDelete && (
                    <button type="button" className="btn btn-sm btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => remove(c._id)}>
                      Delete
                    </button>
                  )}
                  {user && !isAdmin && !canEdit && !c.isFlagged && flagForm?.commentId !== c._id && (
                    <button type="button" className="btn btn-sm btn-ghost" style={{ color: 'var(--warning)' }} onClick={() => setFlagForm({ commentId: c._id, reason: '' })}>
                      <IconFlag /> Flag
                    </button>
                  )}
                </div>
              )}
              {flagForm?.commentId === c._id && (
                <div className="flag-form">
                  <label className="form-label" htmlFor={`flag-reason-${c._id}`} style={{ fontSize: '0.8rem' }}>
                    Why are you flagging this comment? (optional)
                  </label>
                  <input
                    id={`flag-reason-${c._id}`}
                    className="form-input"
                    value={flagForm.reason}
                    onChange={(e) => setFlagForm({ commentId: c._id, reason: e.target.value })}
                    placeholder="e.g. spam, abuse, off-topic"
                    maxLength={200}
                    autoFocus
                  />
                  <div className="comment-actions" style={{ marginTop: '0.5rem' }}>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => submitFlag(c._id, flagForm.reason)}>
                      Submit report
                    </button>
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => setFlagForm(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
