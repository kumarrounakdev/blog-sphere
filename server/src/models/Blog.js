const mongoose = require('mongoose');

// Cover used when the author has not chosen an image yet.
const DEFAULT_COVER = '/covers/javascript.svg';

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    excerpt: {
      type: String,
      required: [true, 'Excerpt is required'],
      maxlength: [250, 'Excerpt cannot exceed 250 characters'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
    },
    coverImage: {
      type: String,
      default: DEFAULT_COVER,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    likesCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Tags are stored lowercase, trimmed, without blanks or duplicates.
blogSchema.pre('validate', function normaliseTags() {
  if (!Array.isArray(this.tags)) {
    return;
  }

  const cleaned = [];

  for (const raw of this.tags) {
    const tag = String(raw).trim().toLowerCase();

    if (tag && !cleaned.includes(tag)) {
      cleaned.push(tag);
    }
  }

  this.tags = cleaned;
});

// Powers plain-text search across the readable parts of an article.
blogSchema.index({ title: 'text', excerpt: 'text', content: 'text' });

module.exports = mongoose.model('Blog', blogSchema);