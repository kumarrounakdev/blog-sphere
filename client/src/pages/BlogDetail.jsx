import { Link, useParams } from 'react-router-dom';
import BlogCard from '../components/blog/BlogCard';
import { blogs } from '../data/blogs';
import { formatDate, initials, readingTime } from '../utils/format';
import {
  IconArrowLeft,
  IconArrowRight,
  IconEye,
  IconFile,
  IconHeart,
} from '../components/common/Icons';

export default function BlogDetail() {
  const { slug } = useParams();
  const blog = blogs.find((item) => item.slug === slug);

  if (!blog) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <div className="empty-icon"><IconFile /></div>
            <h3>This article is not available</h3>
            <p>The link may be mistyped, or the article has moved.</p>
            <Link to="/blogs" className="btn btn-primary">Browse all articles</Link>
          </div>
        </div>
      </div>
    );
  }

  const sameTopic = blogs.filter(
    (item) => item.slug !== blog.slug && item.category.slug === blog.category.slug
  );
  const related = (sameTopic.length > 0
    ? sameTopic
    : blogs.filter((item) => item.slug !== blog.slug)
  ).slice(0, 3);

  return (
    <div className="page">
      <article className="container article">
        <Link
          to="/blogs"
          className="link-quiet"
          style={{ display: 'inline-flex', marginBottom: 'var(--space-5)' }}
        >
          <IconArrowLeft /> All articles
        </Link>

        <div className="chip-row mb-4">
          <Link className="chip" to={`/blogs?category=${blog.category.slug}`}>
            {blog.category.name}
          </Link>
        </div>

        <h1>{blog.title}</h1>
        <p className="text-soft" style={{ fontSize: '1.08rem' }}>{blog.excerpt}</p>

        <div className="article-meta">
          <Link
            to={`/authors/${blog.author._id}`}
            className="article-author"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <span
              className="avatar avatar-md"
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
                fontSize: '0.82rem',
                fontWeight: 500,
                letterSpacing: '0.04em',
              }}
            >
              {initials(blog.author.name)}
            </span>
            <span>
              <strong>{blog.author.name}</strong>
              <span className="small muted flex gap-2" style={{ marginLeft: 8 }}>
                <span>{formatDate(blog.publishedAt)}</span>
                <span>·</span>
                <span>{readingTime(blog.content)} min read</span>
                <span>·</span>
                <span className="flex gap-1"><IconEye /> {blog.viewsCount}</span>
              </span>
            </span>
          </Link>
        </div>

        <img className="article-cover" src={blog.coverImage} alt="" />

        <div className="article-body">
          {blog.content.split('\n\n').map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div className="tag-row mt-4">
          {blog.tags.map((tag) => (
            <Link key={tag} className="chip" to={`/blogs?tag=${tag}`}>#{tag}</Link>
          ))}
        </div>

        <div className="article-actions">
          <span className="flex gap-1 small muted"><IconHeart /> {blog.likesCount} likes</span>
          <span className="flex gap-1 small muted"><IconEye /> {blog.viewsCount} views</span>
          <Link to="/blogs" className="link-quiet right">
            More articles <IconArrowRight />
          </Link>
        </div>

        <section style={{ marginTop: 'var(--space-7)' }}>
          <div className="section-title">
            <h2 style={{ fontSize: '1.3rem' }}>Keep reading</h2>
          </div>
          <div className="blog-grid">
            {related.map((item) => (
              <BlogCard key={item._id} blog={item} />
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
