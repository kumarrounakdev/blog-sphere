import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format.jsx';
import Avatar from '../../components/common/Avatar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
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
      if (search.trim()) params.set('search', search.trim());

      let url = '/admin/users';
      if (params.toString()) {
        url = url + '?' + params;
      }

      let res = await api.get(url);
      setUsers(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    load();
  }, []);

  async function changeRole(u, role) {
    setBusy(u._id);
    setMsg('');
    try {
      let res = await api.patch(`/admin/users/${u._id}/role`, { role: role });
      setUsers(function (prev) {
        return prev.map(function (x) {
          if (x._id === u._id) {
            return res.data;
          }
          return x;
        });
      });
      setMsg(res.message);
    } catch (err) {
      setMsg('Error: ' + err.message);
    } finally {
      setBusy(null);
    }
  }

  async function toggleSuspend(u) {
    setBusy(u._id);
    setMsg('');
    try {
      let res = await api.patch(`/admin/users/${u._id}/status`, { isSuspended: !u.isSuspended });
      setUsers(function (prev) {
        return prev.map(function (x) {
          if (x._id === u._id) {
            return res.data;
          }
          return x;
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
      <form className="flex gap-2" style={{ marginBottom: 'var(--space-4)' }} onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input className="form-input" placeholder="Search users by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 340 }} />
        <button type="submit" className="btn btn-outline">Search</button>
      </form>

      {msg && <div className={`alert ${msg.startsWith('Error') ? 'alert-error' : 'alert-success'}`}>{msg}</div>}
      {loading && <LoadingSpinner label="Loading users…" />}
      {error && <ErrorMessage message={error} onRetry={load} />}

      {!loading && !error && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>User</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="flex gap-2" style={{ alignItems: 'center' }}>
                      <Avatar user={u} size="sm" />
                      <span>
                        <strong>{u.name}</strong>{u._id === me?._id && <span className="muted small"> (you)</span>}
                        <br /><span className="muted small">{u.email}</span>
                      </span>
                    </div>
                  </td>
                  <td><span className={`badge ${u.role === 'admin' ? 'badge-featured' : 'badge-published'}`}>{u.role}</span></td>
                  <td>{u.isSuspended ? <span className="badge badge-draft" style={{ color: 'var(--danger)' }}>Suspended</span> : <span className="badge badge-published">Active</span>}</td>
                  <td className="muted small">{formatDate(u.createdAt)}</td>
                  <td>
                    <div className="row-actions">
                      <select
                        className="form-select form-select-sm"
                        value={u.role}
                        disabled={busy === u._id || u._id === me?._id}
                        aria-label={`Role for ${u.name}`}
                        onChange={(e) => changeRole(u, e.target.value)}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                      <button type="button" className={`btn btn-sm ${u.isSuspended ? 'btn-success' : 'btn-danger'}`} disabled={busy === u._id || u._id === me?._id} onClick={() => toggleSuspend(u)}>
                        {u.isSuspended ? 'Activate' : 'Suspend'}
                      </button>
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
