const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Blog = require('../models/Blog');

async function getComments(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const blog = await Blog.findOne({ _id: id, status: 'published' }).select('_id');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const comments = await Comment.find({ blog: id })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Comments fetched successfully',
      data: comments,
      meta: { total: comments.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function addComment(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';

    if (!content) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    const blog = await Blog.findOne({ _id: id, status: 'published' }).select('_id');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const comment = await Comment.create({
      blog: id,
      author: req.user._id,
      content,
    });

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: await comment.populate('author', 'name avatar'),
    });
  } catch (error) {
    return next(error);
  }
}

async function updateComment(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid comment id' });
    }

    const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';

    if (!content) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You can only edit your own comments' });
    }

    comment.content = content;
    comment.isEdited = true;
    await comment.save();

    return res.status(200).json({
      success: true,
      message: 'Comment updated successfully',
      data: await comment.populate('author', 'name avatar'),
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteComment(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid comment id' });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const isOwner = comment.author.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You can only delete your own comments' });
    }

    await comment.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyComments(req, res, next) {
  try {
    const comments = await Comment.find({ author: req.user._id })
      .populate({ path: 'blog', select: 'title slug status coverImage' })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Your comments fetched successfully',
      data: comments,
      meta: { total: comments.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function flagComment(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid comment id' });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.author.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot flag your own comment' });
    }

    const alreadyFlagged = comment.flaggedBy.some(
      (userId) => userId.toString() === req.user._id.toString()
    );

    if (alreadyFlagged) {
      return res.status(400).json({ success: false, message: 'You have already flagged this comment' });
    }

    comment.flaggedBy.push(req.user._id);
    comment.isFlagged = true;

    if (req.body.reason) {
      comment.flagReason = String(req.body.reason).slice(0, 200);
    }

    await comment.save();

    return res.status(200).json({
      success: true,
      message: 'Comment flagged for moderation',
      data: { flagged: true, flagCount: comment.flaggedBy.length },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getComments,
  addComment,
  updateComment,
  deleteComment,
  getMyComments,
  flagComment,
};