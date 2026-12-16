import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';
import { formatDate } from '../utils/format.jsx';
import Avatar from '../components/common/Avatar';
import BlogCard from '../components/blog/BlogCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import { IconUser, IconPen, IconExternal } from '../components/common/Icons';

export default function AuthorProfile() {
  const { id } = useParams();
  const [author, setAuthor] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(
    function () {
      let cancelled = false;

      async function loadAuthor() {
        try {
          let res = await api.get(`/users/${id}`, { auth: false });
          if (!cancelled) setAuthor(res.data);
        } catch (err) {
          if (!cancelled) {
            if (err.status === 404) {
              setError('This author could not be found.');
            } else {
              setError(err.message);
            }
          }
        }
      }

      loadAuthor();
      return function () {
        cancelled = true;
      };
    },
    [id]
  );

  useEffect(
    function () {
      let cancelled = false;

      async function loadBlogs() {
        setLoading(true);
        try {
          let res = await api.get(`/users/${id}/blogs?page=${page}&limit=6`, { auth: false });
          if (!cancelled) {
            setBlogs(res.data);
            setMeta(res.meta);
          }
        } catch (err) {
          if (!cancelled) setError(err.message);
        } finally {
          if (!cancelled) setLoading(false);
        }
      }

      loadBlogs();
      return function () {
        cancelled = true;
      };
    },
    [id, page]
  );

  if (error && !author) {
    return <div className="page container"><EmptyState icon={IconUser} title="Author not found" message={error} actionLabel="Back to blogs" actionTo="/blogs" /></div>;
  }
  if (!author) return <LoadingSpinner label="Loading author…" />;

  return (
    <div className="page">
      <div className="container">
        <div className="card card-body mb-4" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="profile-header">
            <Avatar user={author} size="lg" />
            <div style={{ flex: 1, minWidth: 260 }}>
              <h1 style={{ marginBottom: 4 }}>{author.name}</h1>
              <p className="muted small" style={{ marginBottom: 10 }}>
                {author.publishedBlogs} published article{author.publishedBlogs === 1 ? '' : 's'} · Joined {formatDate(author.createdAt)}
              </p>
              <p className="text-soft" style={{ marginBottom: 12 }}>{author.bio || 'This author has not written a bio yet.'}</p>
              <div className="social-links">
                {author.socialLinks?.github && <a href={author.socialLinks.github} target="_blank" rel="noreferrer">GitHub <IconExternal /></a>}
                {author.socialLinks?.twitter && <a href={author.socialLinks.twitter} target="_blank" rel="noreferrer">Twitter <IconExternal /></a>}
                {author.socialLinks?.linkedin && <a href={author.socialLinks.linkedin} target="_blank" rel="noreferrer">LinkedIn <IconExternal /></a>}
              </div>
            </div>
          </div>
        </div>

        <h2>Articles by {author.name.split(' ')[0]}</h2>
        {loading ? (
          <LoadingSpinner label="Loading articles…" />
        ) : blogs.length === 0 ? (
          <EmptyState icon={IconPen} title="No published articles yet" message="When this author publishes, their work will appear here." />
        ) : (
          <>
            <div className="blog-grid">
              {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
            </div>
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
