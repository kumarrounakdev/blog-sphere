export default function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span className="muted small" style={{ marginTop: 10 }}>{label}</span>
    </div>
  );
}
