import { Link } from 'react-router-dom';
import { formatDate, initials } from '../../utils/format';
import { IconEye, IconHeart } from '../common/Icons';

export default function BlogCard({ blog }) {
  return (
    <article className="blog-card">
      <Link to={`/blogs/${blog.slug}`} className="blog-card-cover" aria-label={blog.title}>
        <img src={blog.coverImage} alt="" loading="lazy" />
      </Link>

      <div className="blog-card-body">
        <div className="blog-card-meta">
          <Link to="/blogs" className="chip">{blog.category.name}</Link>
          <span className="right muted">{formatDate(blog.publishedAt)}</span>
        </div>

        <h3 className="blog-card-title">
          <Link to={`/blogs/${blog.slug}`}>{blog.title}</Link>
        </h3>

        <p className="blog-card-excerpt">{blog.excerpt}</p>

        <div className="blog-card-meta-bottom">
          <span
            className="avatar avatar-sm"
            role="img"
            aria-label={blog.author.name}
            style={{
              display: 'inline-grid',
              placeItems: 'center',
              flexShrink: 0,
              background: 'var(--paper-sunk)',
              border: '1px solid var(--rule)',
              color: 'var(--ink-soft)',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.66rem',
              fontWeight: 500,
              letterSpacing: '0.04em',
            }}
          >
            {initials(blog.author.name)}
          </span>
          <Link to={`/authors/${blog.author._id}`} style={{ color: 'inherit' }}>
            {blog.author.name}
          </Link>
          <span className="right" style={{ display: 'inline-flex', gap: 'var(--space-3)' }}>
            <span title={`${blog.viewsCount} views`}>
              <IconEye /> {blog.viewsCount}
            </span>
            <span title={`${blog.likesCount} likes`}>
              <IconHeart /> {blog.likesCount}
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}
