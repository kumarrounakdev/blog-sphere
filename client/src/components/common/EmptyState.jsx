import { Link } from 'react-router-dom';
import { IconFile } from './Icons';

export default function EmptyState({ icon: Icon = IconFile, title, message, actionLabel, actionTo }) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        <Icon size="1.7rem" />
      </div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary">{actionLabel}</Link>
      )}
    </div>
  );
}
