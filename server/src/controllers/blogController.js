const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const Category = require('../models/Category');
const escapeRegex = require('../utils/escapeRegex');

// The fields every blog list needs.
const POPULATE = [
  { path: 'author', select: 'name avatar bio' },
  { path: 'category', select: 'name slug' },
];

const SORT_OPTIONS = {
  newest: { publishedAt: -1, createdAt: -1 },
  oldest: { publishedAt: 1, createdAt: 1 },
  mostViewed: { viewsCount: -1 },
  mostLiked: { likesCount: -1 },
};

async function getBlogs(req, res, next) {
  try {
    const { search = '', category = '', tag = '', sort = 'newest' } = req.query;
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 6, 1), 50);

    const filter = { status: 'published' };

    if (search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: pattern },
        { excerpt: pattern },
        { content: pattern },
        { tags: pattern },
      ];
    }

    if (category.trim()) {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const match = await Category.findOne({ slug: category.toLowerCase() });

        if (!match) {
          return res.status(200).json({
            success: true,
            message: 'Blogs fetched successfully',
            data: [],
            meta: { total: 0, page, limit, totalPages: 0 },
          });
        }

        filter.category = match._id;
      }
    }

    if (tag.trim()) {
      filter.tags = tag.trim().toLowerCase();
    }

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate(POPULATE)
        .sort(SORT_OPTIONS[sort] || SORT_OPTIONS.newest)
        .skip((page - 1) * limit)
        .limit(limit),
      Blog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Blogs fetched successfully',
      data: blogs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 0,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getFeaturedBlogs(req, res, next) {
  try {
    const blogs = await Blog.find({ status: 'published', isFeatured: true })
      .populate(POPULATE)
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(6);

    return res.status(200).json({
      success: true,
      message: 'Featured blogs fetched successfully',
      data: blogs,
    });
  } catch (error) {
    return next(error);
  }
}

async function getTrendingBlogs(req, res, next) {
  try {
    const blogs = await Blog.find({ status: 'published' })
      .populate(POPULATE)
      .sort({ viewsCount: -1, likesCount: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      message: 'Trending blogs fetched successfully',
      data: blogs,
    });
  } catch (error) {
    return next(error);
  }
}

async function getRecentBlogs(req, res, next) {
  try {
    const blogs = await Blog.find({ status: 'published' })
      .populate(POPULATE)
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(6);

    return res.status(200).json({
      success: true,
      message: 'Recent blogs fetched successfully',
      data: blogs,
    });
  } catch (error) {
    return next(error);
  }
}

async function getBlogBySlug(req, res, next) {
  try {
    const blog = await Blog.findOne({
      slug: req.params.slug.toLowerCase(),
      status: 'published',
    }).populate(POPULATE);

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Blog fetched successfully',
      data: blog,
    });
  } catch (error) {
    return next(error);
  }
}

async function getBlogById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const blog = await Blog.findOne({ _id: id, status: 'published' }).populate(POPULATE);

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Blog fetched successfully',
      data: blog,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getBlogs,
  getFeaturedBlogs,
  getTrendingBlogs,
  getRecentBlogs,
  getBlogBySlug,
  getBlogById,
};