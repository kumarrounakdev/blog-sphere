import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/format.jsx';
import { mediaUrl } from '../../services/api';
import Avatar from '../common/Avatar';
import { IconEye, IconHeart } from '../common/Icons';

const DEFAULT_COVER = '/uploads/seed-cover-javascript.svg';

export default function BlogCard({ blog, showStatus = false }) {
  let cover = blog.coverImage;
  if (!cover) {
    cover = DEFAULT_COVER;
  }

  return (
    <article className="blog-card">
      <Link to={`/blogs/${blog.slug}`} className="blog-card-cover" aria-label={blog.title}>
        <img
          src={mediaUrl(cover)}
          alt=""
          loading="lazy"

          onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
        />
      </Link>
      <div className="blog-card-body">
        <div className="blog-card-meta">
          {blog.category && (
            <Link to={`/blogs?category=${blog.category.slug}`} className="chip">
              {blog.category.name}
            </Link>
          )}
          {showStatus && <span className={`badge badge-${blog.status}`}>{blog.status}</span>}
          <span className="right muted">{formatDate(blog.publishedAt || blog.createdAt)}</span>
        </div>
        <h3 className="blog-card-title">
          <Link to={`/blogs/${blog.slug}`}>{blog.title}</Link>
        </h3>
        <p className="blog-card-excerpt">{blog.excerpt}</p>
        <div className="blog-card-meta-bottom">
          <Avatar user={blog.author} size="sm" />
          <span>{blog.author?.name || 'Unknown author'}</span>
          <span className="right" style={{ display: 'inline-flex', gap: 'var(--space-3)' }}>
            <span title={`${blog.viewsCount ?? 0} views`}>
              <IconEye /> {blog.viewsCount ?? 0}
            </span>
            <span title={`${blog.likesCount ?? 0} likes`}>
              <IconHeart /> {blog.likesCount ?? 0}
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}
