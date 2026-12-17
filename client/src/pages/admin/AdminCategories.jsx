import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import { IconTag } from '../../components/common/Icons';

const EMPTY = { name: '', description: '', icon: '' };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      let res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();

    if (!form.name.trim()) {
      setMsg('Error: Category name is required.');
      return;
    }

    setBusy(true);
    setMsg('');
    try {
      if (editingId) {
        let res = await api.put(`/categories/${editingId}`, form);
        setMsg(res.message);
      } else {
        let res = await api.post('/categories', form);
        setMsg(res.message);
      }
      setForm(EMPTY);
      setEditingId(null);
      await load();
    } catch (err) {
      setMsg('Error: ' + err.message);
    } finally {
      setBusy(false);
    }
  }

  function startEdit(c) {
    setEditingId(c._id);
    setForm({ name: c.name, description: c.description || '', icon: c.icon || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function remove(c) {
    if (!window.confirm(`Delete category “${c.name}”?`)) return;

    setMsg('');
    try {
      let res = await api.del(`/categories/${c._id}`);
      setMsg(res.message);
      await load();
    } catch (err) {
      setMsg('Error: ' + err.message);
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 'var(--space-5)', alignItems: 'start' }} className="admin-cat-grid">
      <div className="card card-body">
        <h3 style={{ marginBottom: 'var(--space-3)' }}>{editingId ? 'Edit category' : 'New category'}</h3>
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label" htmlFor="cat-name">Name</label>
            <input id="cat-name" className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={60} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="cat-icon">Icon (emoji)</label>
            <input id="cat-icon" className="form-input" placeholder="e.g. js" maxLength={4}
              value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="cat-desc">Description</label>
            <textarea id="cat-desc" className="form-textarea" style={{ minHeight: 70 }} maxLength={200} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{editingId ? 'Save changes' : 'Add category'}</button>
            {editingId && <button type="button" className="btn btn-sm btn-ghost" onClick={() => { setEditingId(null); setForm(EMPTY); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div>
        {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}
        {loading && <LoadingSpinner label="Loading categories…" />}
        {error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && categories.length === 0 && <EmptyState icon={IconTag} title="No categories yet" message="Add your first category using the form." />}
        {!loading && !error && categories.length > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Name</th><th>Slug</th><th>Blogs</th><th>Description</th><th>Actions</th></tr></thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 600 }}><span style={{ marginRight: 6 }}>{c.icon}</span>{c.name}</td>
                    <td className="muted small">/{c.slug}</td>
                    <td>{c.blogCount}</td>
                    <td className="muted small" style={{ maxWidth: 260 }}>{c.description || '—'}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="btn btn-sm btn-outline" onClick={() => startEdit(c)}>Edit</button>
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => remove(c)}>Delete</button>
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
