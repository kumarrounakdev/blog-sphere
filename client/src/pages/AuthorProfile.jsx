import { Link, useParams } from 'react-router-dom';
import BlogCard from '../components/blog/BlogCard';
import { authors, blogs } from '../data/blogs';
import { formatDate, initials } from '../utils/format';
import { IconArrowLeft, IconUser } from '../components/common/Icons';

export default function AuthorProfile() {
  const { id } = useParams();
  const author = authors.find((item) => item._id === id);
  const written = blogs.filter((blog) => blog.author._id === id);

  if (!author) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon"><IconUser /></div>
            <h3>Author not found</h3>
            <p>We could not find a writer with that profile.</p>
            <Link to="/blogs" className="btn btn-primary">Browse all articles</Link>
          </div>
        </div>
      </div>
    );
  }

  const views = written.reduce((sum, blog) => sum + blog.viewsCount, 0);
  const likes = written.reduce((sum, blog) => sum + blog.likesCount, 0);

  return (
    <div className="page">
      <div className="container">
        <Link to="/blogs" className="link-quiet" style={{ display: 'inline-flex' }}>
          <IconArrowLeft /> All articles
        </Link>

        <div className="profile-header" style={{ marginTop: 'var(--space-5)' }}>
          <span
            className="avatar avatar-lg"
            role="img"
            aria-label={author.name}
            style={{
              display: 'inline-grid',
              placeItems: 'center',
              flexShrink: 0,
              background: 'var(--paper-sunk)',
              border: '1px solid var(--rule)',
              color: 'var(--ink-soft)',
              fontFamily: 'var(--font-sans)',
              fontSize: '1.1rem',
              fontWeight: 500,
              letterSpacing: '0.04em',
            }}
          >
            {initials(author.name)}
          </span>
          <div style={{ maxWidth: '60ch' }}>
            <span className="label">Author</span>
            <h1 className="author-name" style={{ marginBottom: 6 }}>{author.name}</h1>
            <p className="muted small" style={{ marginBottom: 8 }}>
              {author.role} · Joined {formatDate(author.joinedAt)}
            </p>
            <p className="text-soft" style={{ margin: 0 }}>{author.bio}</p>
          </div>
        </div>

        <div className="hero-stats" style={{ marginTop: 0, marginBottom: 'var(--space-6)' }}>
          <div className="hero-stat">
            <strong>{written.length}</strong>
            <span>articles</span>
          </div>
          <div className="hero-stat">
            <strong>{views.toLocaleString('en-IN')}</strong>
            <span>reads</span>
          </div>
          <div className="hero-stat">
            <strong>{likes}</strong>
            <span>likes</span>
          </div>
        </div>

        <div className="section-title">
          <h2>Articles by {author.name.split(' ')[0]}</h2>
          <span className="label">{written.length} published</span>
        </div>

        <div className="blog-grid stagger">
          {written.map((blog) => (
            <BlogCard key={blog._id} blog={blog} />
          ))}
        </div>
      </div>
    </div>
  );
}
