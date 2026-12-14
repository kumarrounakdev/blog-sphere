const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const Category = require('../models/Category');
const Comment = require('../models/Comment');
const Like = require('../models/Like');
const Bookmark = require('../models/Bookmark');
const { buildUniqueSlug } = require('../utils/slugify');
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

// Adds isLiked and isBookmarked for the current reader in two queries,
// so a list never needs one lookup per card.
async function withUserFlags(blogs, userId) {
  if (!userId) {
    return blogs;
  }

  const ids = blogs.map((blog) => blog._id);

  const [likes, bookmarks] = await Promise.all([
    Like.find({ user: userId, blog: { $in: ids } }).select('blog'),
    Bookmark.find({ user: userId, blog: { $in: ids } }).select('blog'),
  ]);

  const likedIds = new Set(likes.map((like) => like.blog.toString()));
  const bookmarkedIds = new Set(bookmarks.map((bookmark) => bookmark.blog.toString()));

  return blogs.map((blog) => {
    const plain = blog.toObject ? blog.toObject() : blog;

    plain.isLiked = likedIds.has(blog._id.toString());
    plain.isBookmarked = bookmarkedIds.has(blog._id.toString());

    return plain;
  });
}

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

    const data = await withUserFlags(blogs, req.user ? req.user._id : null);

    return res.status(200).json({
      success: true,
      message: 'Blogs fetched successfully',
      data,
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

    const data = await withUserFlags(blogs, req.user ? req.user._id : null);

    return res.status(200).json({
      success: true,
      message: 'Recent blogs fetched successfully',
      data,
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

    const data = await withUserFlags([blog], req.user ? req.user._id : null);

    return res.status(200).json({
      success: true,
      message: 'Blog fetched successfully',
      data: data[0],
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

    const data = await withUserFlags([blog], req.user ? req.user._id : null);

    return res.status(200).json({
      success: true,
      message: 'Blog fetched successfully',
      data: data[0],
    });
  } catch (error) {
    return next(error);
  }
}

async function getRelatedBlogs(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const blog = await Blog.findOne({ _id: id, status: 'published' }).select('category');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const related = await Blog.find({
      _id: { $ne: blog._id },
      category: blog.category,
      status: 'published',
    })
      .populate(POPULATE)
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(3);

    return res.status(200).json({
      success: true,
      message: 'Related blogs fetched successfully',
      data: related,
    });
  } catch (error) {
    return next(error);
  }
}

async function incrementView(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const blog = await Blog.findOneAndUpdate(
      { _id: id, status: 'published' },
      { $inc: { viewsCount: 1 } },
      { new: true, select: 'viewsCount' }
    );

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'View counted',
      data: { viewsCount: blog.viewsCount },
    });
  } catch (error) {
    return next(error);
  }
}

// Accept either an ObjectId or a typed name and always return a category.
async function resolveCategory({ category, categoryName }) {
  if (categoryName) {
    const resolved = await Category.findOrCreate(categoryName);

    if (!resolved) {
      const error = new Error('Category name cannot be empty');
      error.statusCode = 400;
      throw error;
    }

    return resolved;
  }

  if (!mongoose.Types.ObjectId.isValid(category)) {
    const error = new Error('Invalid category id');
    error.statusCode = 400;
    throw error;
  }

  const resolved = await Category.findById(category);

  if (!resolved) {
    const error = new Error('Category not found');
    error.statusCode = 404;
    throw error;
  }

  return resolved;
}

async function createBlog(req, res, next) {
  try {
    const { title, excerpt, content, category, categoryName, tags, coverImage, status } = req.body;

    if (!title || !excerpt || !content || (!category && !categoryName)) {
      return res.status(400).json({
        success: false,
        message: 'Title, excerpt, content and a category are required',
      });
    }

    const resolvedCategory = await resolveCategory({ category, categoryName });
    const finalStatus = status === 'published' ? 'published' : 'draft';

    const blog = await Blog.create({
      title,
      slug: await buildUniqueSlug(Blog, title),
      excerpt,
      content,
      coverImage: coverImage || undefined,
      author: req.user._id,
      category: resolvedCategory._id,
      tags: Array.isArray(tags) ? tags : [],
      status: finalStatus,
      publishedAt: finalStatus === 'published' ? new Date() : null,
    });

    return res.status(201).json({
      success: true,
      message: finalStatus === 'published' ? 'Blog published successfully' : 'Blog saved as draft',
      data: await blog.populate(POPULATE),
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyBlogs(req, res, next) {
  try {
    const blogs = await Blog.find({ author: req.user._id })
      .populate(POPULATE)
      .sort({ updatedAt: -1 });

    const data = await withUserFlags(blogs, req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Your blogs fetched successfully',
      data,
      meta: { total: blogs.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyDrafts(req, res, next) {
  try {
    const blogs = await Blog.find({ author: req.user._id, status: 'draft' })
      .populate(POPULATE)
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Your drafts fetched successfully',
      data: blogs,
      meta: { total: blogs.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyStats(req, res, next) {
  try {
    const stats = await Blog.aggregate([
      { $match: { author: new mongoose.Types.ObjectId(req.user._id) } },
      {
        $group: {
          _id: null,
          totalBlogs: { $sum: 1 },
          drafts: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
          published: { $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] } },
          views: { $sum: '$viewsCount' },
          likes: { $sum: '$likesCount' },
        },
      },
      { $project: { _id: 0 } },
    ]);

    const data = stats[0] || { totalBlogs: 0, drafts: 0, published: 0, views: 0, likes: 0 };

    return res.status(200).json({
      success: true,
      message: 'Your stats fetched successfully',
      data,
    });
  } catch (error) {
    return next(error);
  }
}

function isOwner(blog, user) {
  const authorId = blog.author?._id ? blog.author._id.toString() : String(blog.author || '');
  return authorId === String(user._id);
}

// The author owns the post; admins can manage any post.
function canManageBlog(blog, user) {
  return isOwner(blog, user) || user.role === 'admin';
}

// Load one blog and fail with 400, 404 or 403 before any write happens.
async function loadManageableBlog(id, user) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error('Invalid blog id');
    error.statusCode = 400;
    throw error;
  }

  const blog = await Blog.findById(id);

  if (!blog) {
    const error = new Error('Blog not found');
    error.statusCode = 404;
    throw error;
  }

  if (!canManageBlog(blog, user)) {
    const error = new Error('You can only change your own articles');
    error.statusCode = 403;
    throw error;
  }

  return blog;
}

async function updateBlog(req, res, next) {
  try {
    const blog = await loadManageableBlog(req.params.id, req.user);
    const { title, excerpt, content, category, categoryName, tags, coverImage, status } = req.body;

    if (categoryName) {
      blog.category = (await resolveCategory({ categoryName }))._id;
    } else if (category !== undefined) {
      blog.category = (await resolveCategory({ category }))._id;
    }

    if (title !== undefined && title !== blog.title) {
      blog.title = title;
      blog.slug = await buildUniqueSlug(Blog, title, blog._id);
    }

    if (excerpt !== undefined) {
      blog.excerpt = excerpt;
    }

    if (content !== undefined) {
      blog.content = content;
    }

    if (coverImage !== undefined) {
      blog.coverImage = coverImage;
    }

    if (tags !== undefined) {
      blog.tags = Array.isArray(tags) ? tags : [];
    }

    if (status !== undefined && status !== blog.status) {
      blog.status = status === 'published' ? 'published' : 'draft';
      blog.publishedAt = blog.status === 'published' ? blog.publishedAt || new Date() : null;
    }

    await blog.save();

    return res.status(200).json({
      success: true,
      message: 'Blog updated successfully',
      data: await blog.populate(POPULATE),
    });
  } catch (error) {
    return next(error);
  }
}

// Nothing should outlive the post, so clear its engagement before the blog row.
async function deleteBlogCascade(blogId) {
  await Promise.all([
    Comment.deleteMany({ blog: blogId }),
    Like.deleteMany({ blog: blogId }),
    Bookmark.deleteMany({ blog: blogId }),
  ]);

  await Blog.deleteOne({ _id: blogId });
}

async function deleteBlog(req, res, next) {
  try {
    const blog = await loadManageableBlog(req.params.id, req.user);
    await deleteBlogCascade(blog._id);

    return res.status(200).json({
      success: true,
      message: 'Blog deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
}

async function publishBlog(req, res, next) {
  try {
    const blog = await loadManageableBlog(req.params.id, req.user);

    if (blog.status === 'published') {
      return res.status(400).json({ success: false, message: 'Blog is already published' });
    }

    blog.status = 'published';
    blog.publishedAt = new Date();
    await blog.save();

    return res.status(200).json({
      success: true,
      message: 'Blog published successfully',
      data: blog,
    });
  } catch (error) {
    return next(error);
  }
}

async function unpublishBlog(req, res, next) {
  try {
    const blog = await loadManageableBlog(req.params.id, req.user);

    if (blog.status === 'draft') {
      return res.status(400).json({ success: false, message: 'Blog is already a draft' });
    }

    blog.status = 'draft';
    blog.publishedAt = null;
    await blog.save();

    return res.status(200).json({
      success: true,
      message: 'Blog moved to drafts',
      data: blog,
    });
  } catch (error) {
    return next(error);
  }
}

async function uploadCoverHandler(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image uploaded. Send multipart/form-data with field "cover"',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Cover image uploaded',
      data: {
        url: '/uploads/' + req.file.filename,
        filename: req.file.filename,
        sizeBytes: req.file.size,
        mimetype: req.file.mimetype,
      },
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
  getRelatedBlogs,
  incrementView,
  createBlog,
  getMyBlogs,
  getMyDrafts,
  getMyStats,
  updateBlog,
  deleteBlog,
  deleteBlogCascade,
  publishBlog,
  unpublishBlog,
  uploadCoverHandler,
};
