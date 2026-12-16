import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(
    function () {
      if (user) {
        navigate('/blogs', { replace: true });
      }
    },
    [user, navigate]
  );

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'reader' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function validate() {
    let e = {};

    if (form.name.trim().length < 2) {
      e.name = 'Name must be at least 2 characters.';
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      e.email = 'Enter a valid email address.';
    }
    if (form.password.length < 6) {
      e.password = 'Password must be at least 6 characters.';
    }
    if (form.password !== form.confirm) {
      e.confirm = 'Passwords do not match.';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setError('');
    if (!validate()) return;

    setBusy(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password, form.role);
      navigate('/blogs');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create your account</h1>
        <p className="muted" style={{ marginBottom: 'var(--space-5)' }}>Join BlogSphere and start publishing in minutes.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={onSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full name</label>
            <input id="name" className="form-input" placeholder="Ada Lovelace" autoComplete="name"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            {errors.name && <div className="form-error">{errors.name}</div>}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">Email</label>
            <input id="reg-email" type="email" className="form-input" placeholder="you@example.com" autoComplete="email"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <input id="reg-password" type="password" className="form-input" placeholder="Min. 6 characters" autoComplete="new-password"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              {errors.password && <div className="form-error">{errors.password}</div>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="confirm">Confirm password</label>
              <input id="confirm" type="password" className="form-input" placeholder="Repeat password" autoComplete="new-password"
                value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
              {errors.confirm && <div className="form-error">{errors.confirm}</div>}
            </div>
          </div>
          <div className="form-group">
            <span className="form-label">I want to</span>
            <div className="role-picker" role="radiogroup" aria-label="Account type">
              <label className={`role-option${form.role === 'reader' ? ' selected' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value="reader"
                  checked={form.role === 'reader'}
                  onChange={() => setForm({ ...form, role: 'reader' })}
                />
                <span className="role-option-title">Read</span>
                <span className="role-option-note">Like, comment and bookmark articles.</span>
              </label>
              <label className={`role-option${form.role === 'author' ? ' selected' : ''}`}>
                <input
                  type="radio"
                  name="role"
                  value="author"
                  checked={form.role === 'author'}
                  onChange={() => setForm({ ...form, role: 'author' })}
                />
                <span className="role-option-title">Write</span>
                <span className="role-option-note">Publish articles and build a following.</span>
              </label>
            </div>
            <p className="form-hint">You can switch between reading and writing any time from your profile.</p>
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? 'Creating account…' : 'Sign up'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
