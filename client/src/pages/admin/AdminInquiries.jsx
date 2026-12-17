import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { formatDate } from '../../utils/format.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import { IconInbox } from '../../components/common/Icons';

const STATUSES = ['new', 'read', 'resolved'];

export default function AdminInquiries() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      let url = '/admin/inquiries';
      if (filter) {
        url = url + '?status=' + filter;
      }

      let res = await api.get(url);
      setItems(res.data);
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
    [filter]
  );

  async function setStatus(item, status) {
    setBusy(item._id);
    setMsg('');
    try {
      let res = await api.patch(`/admin/inquiries/${item._id}/status`, { status: status });
      setItems(function (prev) {
        return prev.map(function (i) {
          if (i._id === item._id) {
            return res.data;
          }
          return i;
        });
      });
      setMsg(res.message);
    } catch (err) {
      setMsg('Error: ' + err.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="flex between wrap gap-3" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="flex gap-1">
          <button type="button" className={`tab ${filter === '' ? 'active' : ''}`} onClick={() => setFilter('')}>All</button>
          {STATUSES.map((s) => (
            <button key={s} type="button" className={`tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)} style={{ textTransform: 'capitalize' }}>{s}</button>
          ))}
        </div>
      </div>

      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}
      {loading && <LoadingSpinner label="Loading inquiries…" />}
      {error && <ErrorMessage message={error} onRetry={load} />}
      {!loading && !error && items.length === 0 && <EmptyState icon={IconInbox} title="No inquiries" message="Messages from the contact form will appear here." />}

      {!loading && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {items.map((i) => (
            <div className="inquiry-card" key={i._id}>
              <header>
                <div>
                  <strong>{i.subject}</strong>
                  <div className="muted small">{i.name} · <a href={`mailto:${i.email}`}>{i.email}</a> · {formatDate(i.createdAt)}</div>
                </div>
                <div className="flex gap-2" style={{ alignItems: 'center' }}>
                  <span className={`badge badge-${i.status}`}>{i.status}</span>
                  <select className="form-select" style={{ width: 130, padding: '4px 8px' }} value={i.status} disabled={busy === i._id}
                    onChange={(e) => setStatus(i, e.target.value)} aria-label="Update status">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </header>
              <p>{i.message}</p>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
