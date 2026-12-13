const User = require('../models/User');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const ContactMessage = require('../models/ContactMessage');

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

module.exports = { getStats };
