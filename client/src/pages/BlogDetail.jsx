import { useEffect, useState } from 'react';
import { mediaUrl } from '../services/api';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, readingTime, renderContent } from '../utils/format.jsx';
import Avatar from '../components/common/Avatar';
import LikeButton from '../components/blog/LikeButton';
import BookmarkButton from '../components/blog/BookmarkButton';
import CommentSection from '../components/blog/CommentSection';
import BlogCard from '../components/blog/BlogCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import { IconFile, IconEye } from '../components/common/Icons';

export default function BlogDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [likers, setLikers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  useEffect(
    function () {
      let cancelled = false;

      async function load() {
        setLoading(true);
        setError('');
        try {
          let res = await api.get(`/blogs/slug/${slug}`);
          if (cancelled) return;

          setBlog(res.data);

          // Bump the view count in the background.
          api.post(`/blogs/${res.data._id}/view`, undefined, { auth: false }).catch(function () {
            // Ignore, views are not critical.
          });

          api
            .get(`/blogs/${res.data._id}/related`, { auth: false })
            .then(function (r) {
              if (!cancelled) setRelated(r.data);
            })
            .catch(function () {
              // Ignore related errors.
            });

          api
            .get(`/blogs/${res.data._id}/likers`, { auth: false })
            .then(function (r) {
              if (!cancelled) setLikers(r.data);
            })
            .catch(function () {
              // Ignore likers errors.
            });
        } catch (err) {
          if (!cancelled) {
            if (err.status === 404) {
              setError('notfound');
            } else {
              setError(err.message);
            }
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      }

      load();
      window.scrollTo(0, 0);

      return function () {
        cancelled = true;
      };
    },
    [slug]
  );

  let isAuthor = false;
  if (user && blog) {
    if (blog.author?._id === user._id) {
      isAuthor = true;
    } else if (user.role === 'admin') {
      isAuthor = true;
    }
  }

  async function onDelete() {
    if (!window.confirm('Delete this blog permanently? Its comments, likes and bookmarks will be removed too.')) {
      return;
    }

    setStatus('Deleting…');
    try {
      await api.del(`/blogs/${blog._id}`);
      navigate('/dashboard');
    } catch (err) {
      setStatus('');
      setError(err.message);
    }
  }

  if (loading) return <LoadingSpinner label="Opening article…" />;

  if (error === 'notfound') {
    return (
      <div className="page container">
        <EmptyState
          icon={IconFile}
          title="This article is not available"
          message="It may have been unpublished or deleted. Drafts are only visible to their authors."
          actionLabel="Browse published articles"
          actionTo="/blogs"
        />
      </div>
    );
  }

  if (error) return <div className="page container"><ErrorMessage message={error} /></div>;
  if (!blog) return null;

  return (
    <div className="page">
      <article className="container article">
        <div className="chip-row mb-4">
          <Link className="chip" to={`/blogs?category=${blog.category?.slug}`}>{blog.category?.name}</Link>
          {blog.isFeatured && <span className="badge badge-featured">Featured</span>}
        </div>

        <h1>{blog.title}</h1>
        <p className="text-soft" style={{ fontSize: '1.08rem' }}>{blog.excerpt}</p>

        <div className="article-meta">
          <Link to={`/authors/${blog.author?._id}`} className="article-author" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Avatar user={blog.author} size="md" />
            <span>
              <strong>{blog.author?.name}</strong>
              <br />
              <span className="small muted flex gap-2"><span>{formatDate(blog.publishedAt)}</span> · <span>{readingTime(blog.content)} min read</span> · <span className="flex gap-1"><IconEye /> {blog.viewsCount}</span></span>
            </span>
          </Link>
          {isAuthor && (
            <span className="right" style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
              <Link to={`/blogs/edit/${blog._id}`} className="btn btn-sm btn-outline">Edit</Link>
              <button type="button" className="btn btn-sm btn-danger" onClick={onDelete} disabled={status === 'Deleting…'}>
                {status || 'Delete'}
              </button>
            </span>
          )}
        </div>

        {blog.coverImage && <img className="article-cover" src={mediaUrl(blog.coverImage)} alt="" onError={(e) => { e.currentTarget.style.opacity = 0.2; }} />}

        <div className="article-body">{renderContent(blog.content)}</div>

        {blog.tags?.length > 0 && (
          <div className="tag-row mt-4">
            {blog.tags.map((t) => (
              <Link key={t} className="chip" to={`/blogs?tag=${t}`}>#{t}</Link>
            ))}
          </div>
        )}

        <div className="article-actions">
          <LikeButton blogId={blog._id} initialCount={blog.likesCount} />
          <BookmarkButton blogId={blog._id} />
          <span className="muted small flex gap-1" style={{ marginLeft: 'auto' }}><IconEye /> {blog.viewsCount} views</span>
        </div>

        {likers.length > 0 && (
          <div className="flex gap-2 wrap" style={{ alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <span className="small muted">Liked by</span>
            {likers.slice(0, 6).map((u) => (
              <Link key={u._id} to={`/authors/${u._id}`} title={u.name} style={{ lineHeight: 0 }}>
                <Avatar user={u} size="sm" />
              </Link>
            ))}
            {likers.length > 6 && <span className="small muted">+{likers.length - 6} more</span>}
          </div>
        )}

        <CommentSection blogId={blog._id} />

        {related.length > 0 && (
          <section style={{ marginTop: 'var(--space-7)' }}>
            <div className="section-title">
              <h2 style={{ fontSize: '1.3rem' }}>Related in {blog.category?.name}</h2>
            </div>
            <div className="blog-grid">
              {related.map((b) => <BlogCard key={b._id} blog={b} />)}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
