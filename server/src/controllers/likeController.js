const mongoose = require('mongoose');
const Like = require('../models/Like');
const Blog = require('../models/Blog');

async function likeBlog(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const blog = await Blog.findOne({ _id: id, status: 'published' }).select('_id');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const existing = await Like.findOne({ blog: id, user: req.user._id });

    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already liked this blog' });
    }

    await Like.create({ blog: id, user: req.user._id });

    const updated = await Blog.findByIdAndUpdate(
      id,
      { $inc: { likesCount: 1 } },
      { new: true, select: 'likesCount' }
    );

    return res.status(201).json({
      success: true,
      message: 'Blog liked',
      data: { liked: true, likesCount: updated.likesCount },
    });
  } catch (error) {
    return next(error);
  }
}

async function unlikeBlog(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const existing = await Like.findOne({ blog: id, user: req.user._id });

    if (!existing) {
      return res.status(400).json({ success: false, message: 'You have not liked this blog' });
    }

    await existing.deleteOne();

    const updated = await Blog.findByIdAndUpdate(
      id,
      { $inc: { likesCount: -1 } },
      { new: true, select: 'likesCount' }
    );

    // Keep the counter honest if it ever drifts below zero.
    let likesCount = updated ? updated.likesCount : 0;

    if (likesCount < 0) {
      likesCount = 0;
      await Blog.findByIdAndUpdate(id, { likesCount: 0 });
    }

    return res.status(200).json({
      success: true,
      message: 'Like removed',
      data: { liked: false, likesCount },
    });
  } catch (error) {
    return next(error);
  }
}

// Tell the signed-in reader whether they liked this blog and show the total.
async function getLikeStatus(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const blog = await Blog.findById(id).select('likesCount');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const found = await Like.exists({ blog: id, user: req.user._id });

    return res.status(200).json({
      success: true,
      message: 'Like status fetched',
      data: { liked: Boolean(found), likesCount: blog.likesCount },
    });
  } catch (error) {
    return next(error);
  }
}

async function getLikers(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const likes = await Like.find({ blog: id }).populate('user', 'name avatar').sort({ createdAt: -1 });

    // A like whose user was deleted simply drops out of the list.
    const users = likes.map((like) => like.user).filter(Boolean);

    return res.status(200).json({
      success: true,
      message: 'Likers fetched successfully',
      data: users,
      meta: { total: users.length },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { likeBlog, unlikeBlog, getLikeStatus, getLikers };