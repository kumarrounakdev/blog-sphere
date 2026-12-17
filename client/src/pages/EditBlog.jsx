import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import BlogEditorForm from '../components/blog/BlogEditorForm';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

export default function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(
    function () {
      let cancelled = false;

      async function load() {
        try {
          let mine = await api.get('/blogs/my/all');
          let found = mine.data.find(function (b) {
            return b._id === id;
          });

          if (!found) {
            try {
              let res = await api.get(`/blogs/${id}`);
              found = res.data;
            } catch (err) {
              // Not in my list and not readable, leave found empty.
            }
          }

          if (!found) {
            setError('Blog not found, or it is not yours to edit.');
          } else if (found.author?._id !== user?._id && user?.role !== 'admin') {
            setError('You can only edit your own articles.');
          } else {
            setBlog(found);
          }
        } catch (err) {
          setError(err.message);
        } finally {
          if (!cancelled) setLoading(false);
        }
      }

      load();
      return function () {
        cancelled = true;
      };
    },
    [id, user]
  );

  async function handleSubmit(payload) {
    setBusy(true);
    setError('');
    try {
      let res = await api.put(`/blogs/${id}`, payload);
      if (payload.status === 'published') {
        navigate(`/blogs/${res.data.slug}`);
      } else {
        navigate('/dashboard', { state: { notice: 'Blog saved.' } });
      }
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (loading) return <LoadingSpinner label="Loading blog…" />;
  if (error && !blog) return <div className="page container"><ErrorMessage message={error} /></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="section-title">
          <div>
            <h1 style={{ marginBottom: 4 }}>Edit blog</h1>
            <p className="muted" style={{ margin: 0 }}>Currently <span className={`badge badge-${blog.status}`}>{blog.status}</span></p>
          </div>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <BlogEditorForm initial={blog} onSubmit={handleSubmit} busy={busy} submitLabel="Saving republishes or keeps the draft state you choose." />
      </div>
    </div>
  );
}
