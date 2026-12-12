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

module.exports = { getComments, addComment };