import { IconAlert } from './Icons';

export default function ErrorMessage({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="alert alert-error" role="alert">
      <div className="flex between wrap gap-3">
        <span className="flex gap-2"><IconAlert size="1.05em" /> {message}</span>
        {onRetry && (
          <button type="button" className="btn btn-sm btn-outline" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
