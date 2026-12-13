const mongoose = require('mongoose');
const User = require('../models/User');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const ContactMessage = require('../models/ContactMessage');
const escapeRegex = require('../utils/escapeRegex');
const { deleteBlogCascade } = require('./blogController');

async function getStats(req, res, next) {
  try {
    const [
      totalUsers,
      totalBlogs,
      publishedBlogs,
      drafts,
      comments,
      newInquiries,
    ] = await Promise.all([
      User.countDocuments(),
      Blog.countDocuments(),
      Blog.countDocuments({ status: 'published' }),
      Blog.countDocuments({ status: 'draft' }),
      Comment.countDocuments(),
      ContactMessage.countDocuments({ status: 'new' }),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Platform stats fetched successfully',
      data: {
        totalUsers,
        totalBlogs,
        publishedBlogs,
        drafts,
        comments,
        newInquiries,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getUsers(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const role = req.query.role || '';
    const filter = {};

    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: pattern }, { email: pattern }];
    }

    if (['reader', 'author', 'admin'].includes(role)) {
      filter.role = role;
    }

    const users = await User.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      data: users.map((user) => user.toSafeJSON()),
      meta: { total: users.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function changeUserRole(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user id' });
    }

    const { role } = req.body;

    if (!['reader', 'author', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be reader, author or admin',
      });
    }

    if (id === req.user._id.toString() && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot remove your own admin role',
      });
    }

    const user = await User.findByIdAndUpdate(id, { role }, { new: true });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      message: `User role changed to ${role}`,
      data: user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

async function changeUserStatus(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user id' });
    }

    const { isSuspended } = req.body;

    if (typeof isSuspended !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isSuspended (boolean) is required',
      });
    }

    if (id === req.user._id.toString() && isSuspended) {
      return res.status(400).json({
        success: false,
        message: 'You cannot suspend your own account',
      });
    }

    const user = await User.findByIdAndUpdate(id, { isSuspended }, { new: true });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      message: isSuspended ? 'User suspended' : 'User activated',
      data: user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

async function getFlaggedComments(req, res, next) {
  try {
    const comments = await Comment.find({ isFlagged: true })
      .populate('author', 'name email avatar')
      .populate('blog', 'title slug status')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Flagged comments fetched successfully',
      data: comments,
      meta: { total: comments.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function dismissFlag(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid comment id' });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    comment.isFlagged = false;
    comment.flagReason = '';
    comment.flaggedBy = [];
    await comment.save();

    return res.status(200).json({
      success: true,
      message: 'Flag dismissed',
      data: comment,
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminBlogs(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const status = req.query.status;
    const filter = {};

    if (status === 'draft' || status === 'published') {
      filter.status = status;
    }

    if (search) {
      filter.title = new RegExp(escapeRegex(search), 'i');
    }

    const blogs = await Blog.find(filter)
      .populate('author', 'name email avatar')
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'All blogs fetched successfully',
      data: blogs,
      meta: { total: blogs.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function toggleFeatureBlog(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    if (blog.status === 'draft' && !blog.isFeatured) {
      return res.status(400).json({
        success: false,
        message: 'Publish the blog before featuring it',
      });
    }

    blog.isFeatured = !blog.isFeatured;
    await blog.save();

    return res.status(200).json({
      success: true,
      message: blog.isFeatured ? 'Blog featured' : 'Blog unfeatured',
      data: { _id: blog._id, isFeatured: blog.isFeatured },
    });
  } catch (error) {
    return next(error);
  }
}

async function adminDeleteBlog(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const blog = await Blog.findById(id).select('_id');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    await deleteBlogCascade(blog._id);

    return res.status(200).json({
      success: true,
      message: 'Blog deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getStats,
  getUsers,
  changeUserRole,
  changeUserStatus,
  getFlaggedComments,
  dismissFlag,
  getAdminBlogs,
  toggleFeatureBlog,
  adminDeleteBlog,
};
