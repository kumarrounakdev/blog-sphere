import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page">
      <div className="container center" style={{ maxWidth: 560, padding: 'var(--space-8) 0' }}>
        <div
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'clamp(3rem, 10vw, 5rem)',
            fontWeight: 300,
            letterSpacing: '-0.04em',
            color: 'var(--rule-strong)',
            lineHeight: 1,
          }}
        >
          404
        </div>
        <h1 style={{ marginTop: 'var(--space-4)' }}>Page not found</h1>
        <p className="muted" style={{ marginBottom: 'var(--space-5)' }}>
          The page you are looking for does not exist, moved, or was never published.
        </p>
        <div className="flex gap-3" style={{ justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">Back home</Link>
          <Link to="/blogs" className="btn btn-outline">Browse blogs</Link>
        </div>
      </div>
    </div>
  );
}
