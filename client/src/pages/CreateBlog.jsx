import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import BlogEditorForm from '../components/blog/BlogEditorForm';

export default function CreateBlog() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(payload, status) {
    setBusy(true);
    setError('');
    try {
      let res = await api.post('/blogs', payload);
      if (status === 'published') {
        navigate(`/blogs/${res.data.slug}`);
      } else {
        navigate('/dashboard', { state: { notice: 'Draft saved. Publish it from your dashboard when ready.' } });
      }
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="section-title">
          <div>
            <h1 style={{ marginBottom: 4 }}>Write a new blog</h1>
            <p className="muted" style={{ margin: 0 }}>Drafts are private to you until you publish.</p>
          </div>
        </div>
        <BlogEditorForm onSubmit={handleSubmit} busy={busy} serverError={error} submitLabel="Published blogs appear immediately on /blogs." />
      </div>
    </div>
  );
}
