import { IconArrowLeft, IconArrowRight } from './Icons';

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  let pages = [];
  let start = Math.max(1, page - 2);
  let end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="page-btn" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page"><IconArrowLeft /></button>
      {start > 1 && (
        <>
          <button type="button" className="page-btn" onClick={() => onChange(1)}>1</button>
          {start > 2 && <span className="muted">…</span>}
        </>
      )}
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          className={`page-btn ${p === page ? 'active' : ''}`}
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
        >
          {p}
        </button>
      ))}
      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="muted">…</span>}
          <button type="button" className="page-btn" onClick={() => onChange(totalPages)}>{totalPages}</button>
        </>
      )}
      <button type="button" className="page-btn" onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Next page"><IconArrowRight /></button>
    </nav>
  );
}
