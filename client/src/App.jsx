import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import BlogCard from './components/blog/BlogCard';
import { IconArrowRight } from './components/common/Icons';
import { blogs, topics } from './data/blogs';

export default function App() {
  const totalReads = blogs.reduce((sum, blog) => sum + blog.viewsCount, 0);

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>

      <Navbar />

      <main id="main">
        <section className="hero">
          <div className="container">
            <span className="label">A MERN stack capstone project</span>
            <h1>
              Ideas worth publishing,
              <br />
              <em>stories worth reading.</em>
            </h1>
            <p className="lead">
              BlogSphere is a community of student writers. Read fresh takes on
              JavaScript, React, Node.js and MongoDB — or publish your own.
            </p>

            <form className="hero-search" role="search" onSubmit={(event) => event.preventDefault()}>
              <input
                className="form-input"
                type="search"
                name="q"
                placeholder="Search articles, topics, tags…"
                aria-label="Search blogs"
              />
              <button type="submit" className="btn btn-primary">Search</button>
            </form>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{blogs.length}+</strong>
                <span>fresh articles</span>
              </div>
              <div className="hero-stat">
                <strong>{topics.length}</strong>
                <span>topics covered</span>
              </div>
              <div className="hero-stat">
                <strong>{totalReads.toLocaleString('en-IN')}</strong>
                <span>reads this month</span>
              </div>
            </div>
          </div>
        </section>

        <div className="page">
          <div className="container">
            <section id="topics" style={{ marginBottom: 'var(--space-7)' }}>
              <div className="section-title">
                <h2>Browse by topic</h2>
                <span className="label">{topics.length} topics</span>
              </div>
              <div className="chip-row">
                {topics.map((topic) => (
                  <a key={topic} href="#latest" className="chip">#{topic}</a>
                ))}
              </div>
            </section>

            <section id="latest">
              <div className="section-title">
                <h2>Latest articles</h2>
                <a href="#latest" className="link-quiet">
                  View all <IconArrowRight />
                </a>
              </div>
              <div className="blog-grid stagger">
                {blogs.map((blog) => (
                  <BlogCard key={blog._id} blog={blog} />
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
