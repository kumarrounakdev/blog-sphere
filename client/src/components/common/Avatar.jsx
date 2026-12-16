import { useState } from 'react';
import { avatarUrl, initials } from '../../utils/format.jsx';
import { mediaUrl } from '../../services/api';

export default function Avatar({ user, size = 'sm', className = '' }) {
  const [broken, setBroken] = useState(false);
  const cls = `avatar avatar-${size} ${className}`.trim();
  const src = avatarUrl(user);

  const dims = { lg: 80, md: 42, sm: 30 };
  let px = dims[size];
  if (!px) {
    px = 30;
  }

  if (broken || !src) {
    return (
      <span
        className={cls}
        role="img"
        aria-label={user?.name || 'User avatar'}
        style={{
          display: 'inline-grid',
          placeItems: 'center',
          width: px,
          height: px,
          flexShrink: 0,
          background: 'var(--paper-sunk)',
          border: '1px solid var(--rule)',
          borderRadius: '50%',
          color: 'var(--ink-soft)',
          fontFamily: 'var(--font-sans)',
          fontSize: size === 'lg' ? '1.1rem' : size === 'md' ? '0.82rem' : '0.66rem',
          fontWeight: 500,
          letterSpacing: '0.04em',
        }}
      >
        {initials(user?.name || '?')}
      </span>
    );
  }
  return (
    <img
      src={mediaUrl(src)}
      alt=""
      className={cls}
      loading="lazy"
      onError={() => setBroken(true)}
      style={{ flexShrink: 0 }}
    />
  );
}
