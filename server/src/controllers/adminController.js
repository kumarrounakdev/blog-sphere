const User = require('../models/User');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const ContactMessage = require('../models/ContactMessage');
const escapeRegex = require('../utils/escapeRegex');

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

module.exports = { getStats, getUsers };
