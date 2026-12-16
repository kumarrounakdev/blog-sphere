import { useEffect, useState } from 'react';
import { IconBookmark, IconBookmarkFilled } from '../common/Icons';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function BookmarkButton({ blogId }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(function () {
    let cancelled = false;

    if (!user) {
      return function () {
        cancelled = true;
      };
    }

    async function checkBookmark() {
      try {
        let res = await api.get('/bookmarks');
        if (!cancelled) {
          let found = res.data.some(function (b) {
            let id = b.blog?._id || b.blog;
            return id === blogId;
          });
          setSaved(found);
        }
      } catch (err) {
        // Ignore, the button just stays unsaved.
      }
    }

    checkBookmark();
    return function () {
      cancelled = true;
    };
  }, [blogId, user]);

  async function toggle() {
    if (!user) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }

    setBusy(true);
    setError('');
    try {
      if (saved) {
        await api.del(`/bookmarks/${blogId}`);
        setSaved(false);
      } else {
        await api.post(`/bookmarks/${blogId}`);
        setSaved(true);
      }
    } catch (err) {
      if (err.status === 404) {
        setSaved(false);
      } else {
        setError(err.message);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <button
        type="button"
        className={`btn ${saved ? 'btn-outline saved' : 'btn-outline'}`}
        onClick={toggle}
        disabled={busy}
        aria-pressed={saved}
        title={user ? (saved ? 'Remove bookmark' : 'Save for later') : 'Log in to bookmark'}
      >
        {saved ? <IconBookmarkFilled /> : <IconBookmark />}
        {saved ? 'Saved' : 'Save'}
      </button>
      {error && <span className="form-error">{error}</span>}
    </span>
  );
}
