import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { IconArrowRight, IconArrowLeft } from '../components/common/Icons';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [devLink, setDevLink] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setDevLink('');

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }

    setBusy(true);
    try {
      let res = await api.post('/auth/forgot-password', { email: email.trim() }, { auth: false });
      setMessage(res.message);
      if (res.data?.devResetLink) {
        setDevLink(res.data.devResetLink);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Forgot password?</h1>
        <p className="muted" style={{ marginBottom: 'var(--space-5)' }}>
          Enter the email on your account and we will send a reset link (valid for 30 minutes).
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}
        {devLink && (
          <div className="alert alert-info small">
            <strong>Local dev:</strong> no mail server is configured, so here is your link.
            <br />
            <Link to={devLink.replace(/^https?:\/\/[^/]+/, '')}>Open reset page <IconArrowRight /></Link>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="fp-email">Email</label>
            <input id="fp-email" type="email" className="form-input" placeholder="you@example.com"
              value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        <p className="auth-switch"><Link to="/login"><IconArrowLeft /> Back to login</Link></p>
      </div>
    </div>
  );
}
