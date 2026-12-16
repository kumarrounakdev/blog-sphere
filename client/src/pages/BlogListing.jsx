import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, qs } from '../services/api';
import BlogCard from '../components/blog/BlogCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import { IconClose, IconSearch } from '../components/common/Icons';

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'mostViewed', label: 'Most viewed' },
  { value: 'mostLiked', label: 'Most liked' },
];

export default function BlogListing() {
  const [params, setParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(params.get('search') || '');
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 6, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  let searchFilter = params.get('search') || '';
  let categoryFilter = params.get('category') || '';
  let tagFilter = params.get('tag') || '';
  let sortFilter = params.get('sort') || 'newest';
  let pageFilter = params.get('page') || '1';

  let filters = {
    search: searchFilter,
    category: categoryFilter,
    tag: tagFilter,
    sort: sortFilter,
    page: pageFilter,
  };

  useEffect(function () {
    setSearchInput(searchFilter);
  }, [searchFilter]);

  useEffect(function () {
    api
      .get('/categories')
      .then(function (r) {
        setCategories(r.data);
      })
      .catch(function () {
        // Ignore, the dropdown just stays empty.
      });

    api
      .get('/tags')
      .then(function (r) {
        setTags(r.data);
      })
      .catch(function () {
        // Ignore, the tag row just stays empty.
      });
  }, []);

  useEffect(
    function () {
      let cancelled = false;

      async function load() {
        setLoading(true);
        setError('');
        try {
          let query = qs({
            search: searchFilter,
            category: categoryFilter,
            tag: tagFilter,
            sort: sortFilter,
            page: pageFilter,
            limit: 6,
          });
          let res = await api.get('/blogs' + query, { auth: false });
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

      load();
      return function () {
        cancelled = true;
      };
    },
    [searchFilter, categoryFilter, tagFilter, sortFilter, pageFilter]
  );

  function updateParam(key, value, resetPage) {
    if (resetPage === undefined) resetPage = true;

    let next = new URLSearchParams(params);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    if (resetPage && key !== 'page') {
      next.delete('page');
    }
    setParams(next);
  }

  const debounceRef = useRef(null);

  function onSearchChange(value) {
    setSearchInput(value);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(function () {
      updateParam('search', value.trim());
    }, 400);
  }

  useEffect(function () {
    return function () {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  function onSearchSubmit(e) {
    e.preventDefault();
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    updateParam('search', searchInput.trim());
  }

  function clearAll() {
    setParams(new URLSearchParams());
  }

  let hasFilters = filters.search || filters.category || filters.tag || filters.sort !== 'newest';

  return (
    <div className="page">
      <div className="container">
        <div className="section-title" style={{ flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ marginBottom: 4 }}>All articles</h1>
            <p className="muted" style={{ margin: 0 }}>
              {loading ? 'Searching…' : `${meta.total} article${meta.total === 1 ? '' : 's'} found`}
              {filters.search && <> for “<strong>{filters.search}</strong>”</>}
            </p>
          </div>
          {hasFilters && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={clearAll}><IconClose /> Clear filters</button>
          )}
        </div>

        <form className="filter-bar" onSubmit={onSearchSubmit} role="search">
          <input
            className="form-input"
            type="search"
            placeholder="Search title, content, tags…"
            aria-label="Search articles"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <select className="form-select" aria-label="Filter by category" value={filters.category} onChange={(e) => updateParam('category', e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
          </select>
          <select className="form-select" aria-label="Filter by tag" value={filters.tag} onChange={(e) => updateParam('tag', e.target.value)}>
            <option value="">All tags</option>
            {tags.map((t) => <option key={t} value={t}>#{t}</option>)}
          </select>
          <select className="form-select" aria-label="Sort order" value={filters.sort} onChange={(e) => updateParam('sort', e.target.value)}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </form>

        {tags.length > 0 && (
          <div className="tag-row">
            {tags.slice(0, 12).map((t) => (
              <button
                key={t}
                type="button"
                className="chip"
                style={{ cursor: 'pointer', ...(filters.tag === t ? { background: 'var(--ink)', color: 'var(--paper)', borderColor: 'var(--ink)' } : {}) }}
                onClick={() => updateParam('tag', filters.tag === t ? '' : t)}
              >
                #{t}
              </button>
            ))}
          </div>
        )}

        {loading && <LoadingSpinner label="Loading articles…" />}
        {error && <ErrorMessage message={error} />}

        {!loading && !error && blogs.length === 0 && (
          <EmptyState
            icon={IconSearch}
            title="No articles match your filters"
            message="Try a different search term or clear the filters to see everything."
            actionLabel="Clear filters"
            actionTo="/blogs"
          />
        )}

        {!loading && !error && blogs.length > 0 && (
          <>
            <div className="blog-grid">
              {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
            </div>
            <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(p) => updateParam('page', String(p), false)} />
          </>
        )}
      </div>
    </div>
  );
}
