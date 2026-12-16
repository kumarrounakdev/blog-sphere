import { useEffect, useState } from 'react';
import { mediaUrl } from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { formatDate } from '../utils/format.jsx';
import Avatar from '../components/common/Avatar';
import BlogCard from '../components/blog/BlogCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import { IconArrowRight, IconEye, IconHeart, IconPen } from '../components/common/Icons';

export default function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      let featuredRes = await api.get('/blogs/featured');
      let recentRes = await api.get('/blogs/recent');
      let catRes = await api.get('/categories');
      let trendingRes = await api.get('/blogs/trending');

      setFeatured(featuredRes.data);
      setRecent(recentRes.data);
      setCategories(catRes.data);
      setTrending(trendingRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    load();
  }, []);

  function onSearch(e) {
    e.preventDefault();
    let text = search.trim();
    if (text) {
      navigate('/blogs?search=' + encodeURIComponent(text));
    } else {
      navigate('/blogs');
    }
  }

  let heroBlog = featured[0];
  let sideFeatured = featured.slice(1, 4);

  let totalViews = 0;
  for (let i = 0; i < recent.length; i++) {
    totalViews = totalViews + (recent[i].viewsCount || 0);
  }

  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="label">A MERN stack capstone project</span>
          <h1>Ideas worth publishing,<br /><em>stories worth reading.</em></h1>
          <p className="lead">
            BlogSphere is a community of student writers. Read fresh takes on
            JavaScript, React, Node.js and MongoDB — or publish your own.
          </p>
          <form className="hero-search" onSubmit={onSearch} role="search">
            <input
              className="form-input"
              type="search"
              placeholder="Search articles, topics, tags…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search blogs"
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
          <div className="hero-stats">
            <div className="hero-stat"><strong>{recent.length}+</strong><span>fresh articles</span></div>
            <div className="hero-stat"><strong>{categories.length}</strong><span>topics covered</span></div>
            <div className="hero-stat"><strong>{totalViews.toLocaleString()}</strong><span>reads on recent posts</span></div>
          </div>
        </div>
      </section>

      <div className="page">
        <div className="container">
          {loading && <LoadingSpinner label="Loading the latest posts…" />}
          {error && <ErrorMessage message={error} onRetry={load} />}

          {!loading && !error && (
            <>
              {featured.length > 0 && (
                <section className="mb-4" style={{ marginBottom: 'var(--space-7)' }}>
                  <div className="section-title">
                    <h2>Featured this week</h2>
                    <Link to="/blogs" className="link-quiet">View all <IconArrowRight /></Link>
                  </div>
                  <div className="featured-grid">
                    {heroBlog && (
                      <Link to={`/blogs/${heroBlog.slug}`} className="featured-card">
                        <img src={mediaUrl(heroBlog.coverImage)} alt="" onError={(e) => { e.currentTarget.style.opacity = 0.2; }} />
                        <div className="featured-card-body">
                          <span className="badge badge-featured">Featured</span>
                          <h3 style={{ marginTop: 10 }}>{heroBlog.title}</h3>
                          <p>{heroBlog.excerpt}</p>
                          <div className="blog-card-meta-bottom" style={{ borderTop: 0, paddingTop: 0 }}>
                            <Avatar user={heroBlog.author} size="sm" />
                            <span>{heroBlog.author?.name}</span>
                            <span className="muted">{formatDate(heroBlog.publishedAt)}</span>
                          </div>
                        </div>
                      </Link>
                    )}
                    <div className="featured-side">
                      {sideFeatured.map((b) => (
                        <Link to={`/blogs/${b.slug}`} className="mini-card" key={b._id}>
                          <img src={mediaUrl(b.coverImage)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.opacity = 0.15; }} />
                          <div>
                            <h4>{b.title}</h4>
                            <span className="flex gap-1" style={{ alignItems: 'center' }}>{b.category?.name} <IconEye /> {b.viewsCount}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              <section className="mb-4">
                <div className="section-title">
                  <h2>Browse by topic</h2>
                  <Link to="/blogs" className="link-quiet">All topics <IconArrowRight /></Link>
                </div>
                <div className="chip-row">
                  {categories.map((c) => (
                    <Link key={c._id} to={`/blogs?category=${c.slug}`} className="chip" style={{ padding: '7px 14px' }}>
                      {c.name} <span className="muted">{c.blogCount}</span>
                    </Link>
                  ))}
                </div>
              </section>

              {trending.length > 0 && (
                <section className="mb-4" style={{ marginBottom: 'var(--space-7)' }}>
                  <div className="section-title">
                    <h2>Trending now</h2>
                    <Link to="/blogs?sort=mostViewed" className="link-quiet">Most viewed <IconArrowRight /></Link>
                  </div>
                  <div className="trending-list">
                    {trending.map((b, i) => (
                      <Link to={`/blogs/${b.slug}`} className="trending-row" key={b._id}>
                        <span className="trending-rank">{String(i + 1).padStart(2, '0')}</span>
                        <span>
                          <span className="trending-title">{b.title}</span>
                          <br />
                          <span className="small muted">{b.author?.name} · {b.category?.name}</span>
                        </span>
                        <span className="trending-meta">
                          <span><IconEye /> {b.viewsCount}</span>
                          <span><IconHeart /> {b.likesCount}</span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              <section>
                <div className="section-title">
                  <h2>Recent posts</h2>
                  <Link to="/blogs" className="link-quiet">See all <IconArrowRight /></Link>
                </div>
                {recent.length === 0 ? (
                  <EmptyState icon={IconPen} title="No posts yet" message="Be the first to publish a blog on BlogSphere." actionLabel="Write a blog" actionTo="/blogs/create" />
                ) : (
                  <div className="blog-grid stagger">
                    {recent.map((b) => <BlogCard key={b._id} blog={b} />)}
                  </div>
                )}
              </section>

            </>
          )}
        </div>
      </div>
    </>
  );
}
