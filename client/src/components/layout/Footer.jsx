import { Link } from 'react-router-dom';
import { topics } from '../../data/blogs';

export default function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ marginBottom: 10 }}>
              <span className="brand-mark" aria-hidden="true">B</span>
              BlogSphere
            </div>
            <p className="muted small" style={{ maxWidth: 340 }}>
              A MERN-stack blogging platform built as a full-stack capstone:
              React, Express, MongoDB and JWT authentication with role-based access.
            </p>
          </div>

          <div>
            <h4>Explore</h4>
            <Link to="/blogs">All blogs</Link>
            <Link to="/blogs">Most viewed</Link>
            <Link to="/about">About the project</Link>
            <Link to="/contact">Contact us</Link>
          </div>

          <div>
            <h4>Popular topics</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {topics.map((topic) => (
                <Link
                  key={topic}
                  to="/blogs"
                  className="chip"
                  style={{ fontSize: '0.75rem', padding: '2px 9px' }}
                >
                  #{topic}
                </Link>
              ))}
            </div>
            <div style={{ marginTop: 12 }}>
              <Link to="/dashboard">Author dashboard</Link>
              <Link to="/bookmarks">Your bookmarks</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} BlogSphere. Built for learning.</span>
          <span>React · Express · MongoDB · Node.js</span>
        </div>
      </div>
    </footer>
  );
}
