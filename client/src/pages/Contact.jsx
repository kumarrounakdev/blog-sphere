import { useState } from 'react';
import { api } from '../services/api';
import { IconCheck } from '../components/common/Icons';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  function validate() {
    let e = {};

    if (!form.name.trim()) {
      e.name = 'Your name is required.';
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      e.email = 'Enter a valid email address.';
    }
    if (!form.subject.trim()) {
      e.subject = 'A subject helps us route your message.';
    }
    if (form.message.trim().length < 10) {
      e.message = 'Tell us a little more (min. 10 characters).';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setStatus('');
    if (!validate()) return;

    setBusy(true);
    try {
      let res = await api.post('/inquiries', form, { auth: false });
      setStatus(res.message || 'Message sent!');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus('error:' + err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="container contact-layout">
        <div>
          <span className="label">Contact</span>
          <h1>Talk to us</h1>
          <p className="text-soft">
            Questions about the project, guest-post ideas or bug reports — send a message
            and it lands straight in the admin inquiries dashboard. This form is rate-limited
            to 5 submissions per hour per IP.
          </p>
          <ul className="feature-list mt-4">
            <li>Reach the maintainers directly</li>
            <li>Suggest topics you want covered</li>
            <li>Report bugs or broken links</li>
          </ul>
        </div>

        <div className="card card-body">
          {status && !status.startsWith('error:') && <div className="alert alert-success flex gap-2"><IconCheck /> {status}</div>}
          {status.startsWith('error:') && <div className="alert alert-error">{status.slice(6)}</div>}

          <form onSubmit={onSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="c-name">Name</label>
                <input id="c-name" className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                {errors.name && <div className="form-error">{errors.name}</div>}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="c-email">Email</label>
                <input id="c-email" type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                {errors.email && <div className="form-error">{errors.email}</div>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="c-subject">Subject</label>
              <input id="c-subject" className="form-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              {errors.subject && <div className="form-error">{errors.subject}</div>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="c-message">Message</label>
              <textarea id="c-message" className="form-textarea" style={{ minHeight: 140 }} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              {errors.message && <div className="form-error">{errors.message}</div>}
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Sending…' : 'Send message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
