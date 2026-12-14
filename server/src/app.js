const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const tagRoutes = require('./routes/tagRoutes');
const blogRoutes = require('./routes/blogRoutes');
const commentRoutes = require('./routes/commentRoutes');
const bookmarkRoutes = require('./routes/bookmarkRoutes');
const inquiryRoutes = require('./routes/inquiryRoutes');
const adminRoutes = require('./routes/adminRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Browsers send the exact scheme, host and port, so compare full origins.
function allowedOrigins() {
  return (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

const origins = allowedOrigins();

const app = express();

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header (curl, Postman, uptime probes) pass.
      if (!origin || origins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error(`CORS: origin ${origin} is not allowed`);
      error.statusCode = 403;
      return callback(error);
    },
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// Serve the probe at both the root and the versioned API path.
app.use('/health', healthRoutes);
app.use('/api/v1/health', healthRoutes);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/tags', tagRoutes);
app.use('/api/v1/blogs', blogRoutes);
app.use('/api/v1/comments', commentRoutes);
app.use('/api/v1/bookmarks', bookmarkRoutes);
app.use('/api/v1/inquiries', inquiryRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/uploads', uploadRoutes);

// Uploaded images are saved on disk and served from here.
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use(notFound);
app.use(errorHandler);

module.exports = app;