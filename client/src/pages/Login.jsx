import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const from = location.state?.from || '/blogs';

  useEffect(
    function () {
      if (user) {
        navigate('/blogs', { replace: true });
      }
    },
    [user, navigate]
  );

  async function onSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password) {
      setError('Please fill in both fields.');
      return;
    }

    setBusy(true);
    try {
      await login(form.email.trim(), form.password);
      let landing;
      if (location.state?.from) {
        landing = location.state.from;
      } else {
        landing = '/blogs';
      }
      navigate(landing, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function demoLogin(email) {
    setForm({ email: email, password: 'Password123' });
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Welcome back</h1>
        <p className="muted" style={{ marginBottom: 'var(--space-5)' }}>Log in to write, like, comment and bookmark.</p>

        {error && <div className="alert alert-error">{error}</div>}
        {location.state?.notice && <div className="alert alert-success">{location.state.notice}</div>}

        <form onSubmit={onSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <input id="email" type="email" className="form-input" placeholder="you@example.com" autoComplete="email"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <div className="flex between" style={{ alignItems: 'baseline' }}>
              <label className="form-label" htmlFor="password">Password</label>
              <Link to="/forgot-password" className="small" style={{ fontSize: '0.8rem' }}>Forgot password?</Link>
            </div>
            <input id="password" type="password" className="form-input" placeholder="••••••••" autoComplete="current-password"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <div className="alert alert-info" style={{ marginTop: 'var(--space-4)', fontSize: '0.83rem' }}>
          <strong>Demo accounts</strong> (password: <code>Password123</code>)<br />
          <button type="button" className="btn btn-sm btn-ghost" style={{ padding: '2px 0' }} onClick={() => demoLogin('aarav@blogsphere.dev')}>
            aarav@blogsphere.dev
          </button> · author
          <br />
          <button type="button" className="btn btn-sm btn-ghost" style={{ padding: '2px 0' }} onClick={() => demoLogin('admin@blogsphere.dev')}>
            admin@blogsphere.dev
          </button> · admin
        </div>

        <p className="auth-switch">
          New to BlogSphere? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
