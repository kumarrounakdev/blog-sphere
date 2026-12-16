import { useEffect, useState } from 'react';
import { IconHeart, IconHeartFilled } from '../common/Icons';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function LikeButton({ blogId, initialCount = 0 }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(function () {
    let cancelled = false;

    if (!user) {
      setLiked(false);
      setCount(initialCount);
      return function () {
        cancelled = true;
      };
    }

    async function checkStatus() {
      try {
        let res = await api.get(`/blogs/${blogId}/like-status`);
        if (!cancelled) {
          setLiked(res.data.liked);
          setCount(res.data.likesCount);
        }
      } catch (err) {
        // Just keep the default state if this fails.
      }
    }

    checkStatus();
    return function () {
      cancelled = true;
    };
  }, [blogId, user, initialCount]);

  async function toggle() {
    if (!user) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }

    setBusy(true);
    setError('');
    try {
      if (liked) {
        let res = await api.del(`/blogs/${blogId}/like`);
        setLiked(false);
        setCount(res.data.likesCount);
      } else {
        let res = await api.post(`/blogs/${blogId}/like`);
        setLiked(true);
        setCount(res.data.likesCount);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <button
        type="button"
        className={`btn ${liked ? 'btn-outline liked' : 'btn-outline'}`}
        onClick={toggle}
        disabled={busy}
        aria-pressed={liked}
        title={user ? (liked ? 'Remove like' : 'Like this blog') : 'Log in to like'}
      >
        {liked ? <IconHeartFilled /> : <IconHeart />}
        {liked ? 'Liked' : 'Like'}
        <span className="muted">{count}</span>
      </button>
      {error && <span className="form-error">{error}</span>}
    </span>
  );
}
