import { useState } from 'react';
import { IconCheck } from '../components/common/Icons';

const EMPTY = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  function update(field, value) {
    setForm({ ...form, [field]: value });
  }

  function validate() {
    const next = {};

    if (!form.name.trim()) next.name = 'Your name is required.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.subject.trim()) next.subject = 'A subject helps us route your message.';
    if (form.message.trim().length < 10) next.message = 'Tell us a little more (min. 10 characters).';

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function onSubmit(event) {
    event.preventDefault();
    setSent(false);
    if (!validate()) return;

    setSent(true);
    setForm(EMPTY);
    setErrors({});
  }

  return (
    <div className="page">
      <div className="container contact-layout">
        <div>
          <span className="label">Contact</span>
          <h1>Talk to us</h1>
          <p className="text-soft">
            Questions about the project, guest-post ideas or bug reports — we would
            love to hear them. Send a note and the maintainers will get back to you.
          </p>
          <ul className="feature-list mt-4">
            <li>Reach the maintainers directly</li>
            <li>Suggest topics you want covered</li>
            <li>Report bugs or broken links</li>
          </ul>
          <p className="small muted mt-4">
            This preview validates the form locally. Message delivery is connected
            when the Express API arrives.
          </p>
        </div>

        <div className="card card-body">
          {sent && (
            <div className="alert alert-success flex gap-2">
              <IconCheck /> Thanks for reaching out. Your message is ready to send.
            </div>
          )}

          <form onSubmit={onSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="c-name">Name</label>
                <input
                  id="c-name"
                  className="form-input"
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                />
                {errors.name && <div className="form-error">{errors.name}</div>}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="c-email">Email</label>
                <input
                  id="c-email"
                  type="email"
                  className="form-input"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                />
                {errors.email && <div className="form-error">{errors.email}</div>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="c-subject">Subject</label>
              <input
                id="c-subject"
                className="form-input"
                value={form.subject}
                onChange={(event) => update('subject', event.target.value)}
              />
              {errors.subject && <div className="form-error">{errors.subject}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="c-message">Message</label>
              <textarea
                id="c-message"
                className="form-textarea"
                style={{ minHeight: 140 }}
                value={form.message}
                onChange={(event) => update('message', event.target.value)}
              />
              {errors.message && <div className="form-error">{errors.message}</div>}
            </div>

            <button type="submit" className="btn btn-primary">Send message</button>
          </form>
        </div>
      </div>
    </div>
  );
}
