import { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/common/Avatar';
import UploadField from '../components/common/UploadField';

export default function Profile() {
  const { user, refreshUser, replaceToken } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    github: user?.socialLinks?.github || '',
    twitter: user?.socialLinks?.twitter || '',
    linkedin: user?.socialLinks?.linkedin || '',
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busyProfile, setBusyProfile] = useState(false);
  const [busyPw, setBusyPw] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });

  async function saveProfile(e) {
    e.preventDefault();
    setBusyProfile(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const res = await api.put('/users/profile', {
        name: form.name.trim(),
        bio: form.bio,
        avatar: form.avatar,
        socialLinks: {
          github: form.github.trim(),
          twitter: form.twitter.trim(),
          linkedin: form.linkedin.trim(),
        },
      });
      await refreshUser();
      setProfileMsg({ type: 'success', text: res.message || 'Profile updated.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message });
    } finally {
      setBusyProfile(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setPwMsg({ type: '', text: '' });

    if (pw.newPassword.length < 6) {
      setPwMsg({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (pw.newPassword !== pw.confirm) {
      setPwMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setBusyPw(true);
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      replaceToken(res.data?.token);
      setPwMsg({ type: 'success', text: res.message || 'Password changed.' });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPwMsg({ type: 'error', text: err.message });
    } finally {
      setBusyPw(false);
    }
  }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 900 }}>
        <div className="section-title">
          <div>
            <h1 style={{ marginBottom: 4 }}>Your profile</h1>
            <p className="muted" style={{ margin: 0 }}>This information appears on your author page and below your articles.</p>
          </div>
        </div>

        <div className="card card-body mb-4" style={{ marginBottom: 'var(--space-5)' }}>
          <div className="flex gap-4" style={{ alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <Avatar user={form.name ? { ...user, name: form.name, avatar: form.avatar || user?.avatar } : user || {}} size="lg" />
            <div>
              <strong style={{ fontSize: '1.1rem' }}>{user?.name}</strong>
              <div className="muted small">{user?.email} · <span className={`badge badge-${user?.role === 'admin' ? 'featured' : 'published'}`}>{user?.role}</span></div>
            </div>
          </div>

          {profileMsg.text && <div className={`alert ${profileMsg.type === 'error' ? 'alert-error' : 'alert-success'}`}>{profileMsg.text}</div>}

          <form onSubmit={saveProfile}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="p-name">Name</label>
                <input id="p-name" className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={50} />
              </div>
              <UploadField
                label="Avatar image"
                endpoint="/users/avatar"
                field="avatar"
                maxMB={2}
                previewRatio="1/1"
                value={form.avatar}
                onChange={(url) => setForm((f) => ({ ...f, avatar: url }))}
                hint="Max 2MB. JPEG, PNG or WebP."
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="p-bio">Bio</label>
              <textarea id="p-bio" className="form-textarea" style={{ minHeight: 80 }} maxLength={250} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              <div className="form-hint">{form.bio.length}/250 characters</div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="p-github">GitHub URL</label>
                <input id="p-github" className="form-input" value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="p-twitter">Twitter URL</label>
                <input id="p-twitter" className="form-input" value={form.twitter} onChange={(e) => setForm({ ...form, twitter: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="p-linkedin">LinkedIn URL</label>
              <input id="p-linkedin" className="form-input" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={busyProfile}>{busyProfile ? 'Saving...' : 'Save profile'}</button>
          </form>
        </div>

        <div className="card card-body">
          <h3>Change password</h3>
          {pwMsg.text && <div className={`alert ${pwMsg.type === 'error' ? 'alert-error' : 'alert-success'}`}>{pwMsg.text}</div>}
          <form onSubmit={changePassword}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="pw-current">Current password</label>
                <input id="pw-current" type="password" className="form-input" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="pw-new">New password</label>
                <input id="pw-new" type="password" className="form-input" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="pw-confirm">Confirm new password</label>
              <input id="pw-confirm" type="password" className="form-input" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-outline" disabled={busyPw}>{busyPw ? 'Updating...' : 'Update password'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
