import { Link, useSearchParams } from 'react-router-dom';
import BlogCard from '../components/blog/BlogCard';
import { blogs } from '../data/blogs';
import { IconSearch } from '../components/common/Icons';

export default function BlogListing() {
  const [params] = useSearchParams();
  const search = params.get('search') || '';
  const category = params.get('category') || '';

  const categories = [];
  blogs.forEach((blog) => {
    const exists = categories.some((item) => item.slug === blog.category.slug);
    if (!exists) categories.push(blog.category);
  });

  const visible = blogs.filter((blog) => {
    const haystack = `${blog.title} ${blog.excerpt} ${blog.category.name}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search.toLowerCase());
    const matchesCategory = !category || blog.category.slug === category;
    return matchesSearch && matchesCategory;
  });

  const activeCategory = categories.find((item) => item.slug === category);
  let filterNote = '';
  if (search && activeCategory) {
    filterNote = `Results for “${search}” in ${activeCategory.name}`;
  } else if (search) {
    filterNote = `Results for “${search}”`;
  } else if (activeCategory) {
    filterNote = `Articles about ${activeCategory.name}`;
  }

  return (
    <div className="page">
      <div className="container">
        <span className="label">The archive</span>
        <h1>All articles</h1>
        <p className="lead" style={{ maxWidth: '58ch' }}>
          Essays, tutorials and field notes from student writers. Pick a topic or
          start with the newest piece.
        </p>

        <div className="chip-row" style={{ margin: 'var(--space-5) 0' }}>
          <Link
            to="/blogs"
            className="chip"
            style={!category ? { background: 'var(--ink)', color: 'var(--paper)', borderColor: 'var(--ink)' } : undefined}
          >
            All topics
          </Link>
          {categories.map((item) => (
            <Link
              key={item.slug}
              to={`/blogs?category=${item.slug}`}
              className="chip"
              style={category === item.slug ? { background: 'var(--ink)', color: 'var(--paper)', borderColor: 'var(--ink)' } : undefined}
            >
              {item.name}
            </Link>
          ))}
        </div>

        {filterNote && (
          <div className="alert alert-info flex between wrap" style={{ gap: 'var(--space-3)' }}>
            <span>{filterNote}</span>
            <Link to="/blogs" className="btn btn-sm btn-outline">Clear filters</Link>
          </div>
        )}

        <div className="section-title" style={{ marginTop: 'var(--space-5)' }}>
          <h2>{visible.length} {visible.length === 1 ? 'article' : 'articles'}</h2>
          <span className="label">Newest first</span>
        </div>

        {visible.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><IconSearch /></div>
            <h3>No articles found</h3>
            <p>Nothing matches that filter yet. Try another topic or clear the filters.</p>
            <Link to="/blogs" className="btn btn-outline">Show all articles</Link>
          </div>
        ) : (
          <div className="blog-grid stagger">
            {visible.map((blog) => (
              <BlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
