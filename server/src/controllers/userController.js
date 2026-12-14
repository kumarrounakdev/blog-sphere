const mongoose = require('mongoose');
const User = require('../models/User');
const Blog = require('../models/Blog');

// Only fields that belong on a public author page.
const PUBLIC_FIELDS = 'name avatar bio socialLinks role createdAt isSuspended';

async function getProfile(req, res, next) {
  try {
    return res.status(200).json({
      success: true,
      message: 'Profile fetched',
      data: req.user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { name, bio, avatar, socialLinks, role } = req.body;
    const user = await User.findById(req.user._id);

    if (role !== undefined && role !== user.role) {
      if (!['reader', 'author', 'admin'].includes(role)) {
        return res.status(400).json({
          success: false,
          message: 'Role must be reader, author or admin',
        });
      }

      if (role === 'admin' && user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only an admin can grant admin access',
        });
      }

      if (user.role === 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Admin roles are managed from the admin panel',
        });
      }

      user.role = role;
    }

    if (name !== undefined) {
      user.name = name;
    }

    if (bio !== undefined) {
      user.bio = bio;
    }

    if (avatar !== undefined) {
      user.avatar = avatar;
    }

    if (socialLinks !== undefined && typeof socialLinks === 'object' && socialLinks !== null) {
      const current = user.socialLinks || {};

      user.socialLinks = {
        github: socialLinks.github === undefined || socialLinks.github === null
          ? current.github || ''
          : socialLinks.github,
        twitter: socialLinks.twitter === undefined || socialLinks.twitter === null
          ? current.twitter || ''
          : socialLinks.twitter,
        linkedin: socialLinks.linkedin === undefined || socialLinks.linkedin === null
          ? current.linkedin || ''
          : socialLinks.linkedin,
      };
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

async function getAuthors(req, res, next) {
  try {
    // Count published blogs per author so the page can show real totals.
    const authors = await User.aggregate([
      { $match: { role: { $in: ['author', 'admin'] }, isSuspended: { $ne: true } } },
      {
        $lookup: {
          from: 'blogs',
          let: { userId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$author', '$$userId'] },
                    { $eq: ['$status', 'published'] },
                  ],
                },
              },
            },
            { $count: 'count' },
          ],
          as: 'published',
        },
      },
      {
        $project: {
          name: 1,
          avatar: 1,
          bio: 1,
          socialLinks: 1,
          createdAt: 1,
          publishedBlogs: { $ifNull: [{ $arrayElemAt: ['$published.count', 0] }, 0] },
        },
      },
      { $sort: { publishedBlogs: -1, name: 1 } },
    ]);

    return res.status(200).json({
      success: true,
      message: 'Authors fetched successfully',
      data: authors,
      meta: { total: authors.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function getPublicProfile(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user id' });
    }

    const user = await User.findById(id).select(PUBLIC_FIELDS);

    if (!user || user.isSuspended) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }

    const publishedBlogs = await Blog.countDocuments({ author: user._id, status: 'published' });
    const publicUser = user.toObject();
    delete publicUser.isSuspended;

    return res.status(200).json({
      success: true,
      message: 'Author fetched successfully',
      data: { ...publicUser, publishedBlogs },
    });
  } catch (error) {
    return next(error);
  }
}

async function getAuthorBlogs(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user id' });
    }

    const author = await User.findById(id).select('_id');

    if (!author) {
      return res.status(404).json({ success: false, message: 'Author not found' });
    }

    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 6, 1), 50);
    const filter = { author: id, status: 'published' };

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate('author', 'name avatar')
        .populate('category', 'name slug')
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Blog.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Author blogs fetched successfully',
      data: blogs,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) || 0 },
    });
  } catch (error) {
    return next(error);
  }
}

async function uploadAvatarHandler(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image uploaded. Send multipart/form-data with field "avatar"',
      });
    }

    const user = await User.findById(req.user._id);
    user.avatar = '/uploads/' + req.file.filename;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Avatar updated successfully',
      data: { url: user.avatar, ...user.toSafeJSON() },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  getAuthors,
  getPublicProfile,
  getAuthorBlogs,
  uploadAvatarHandler,
};