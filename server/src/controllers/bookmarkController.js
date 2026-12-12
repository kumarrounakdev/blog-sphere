const mongoose = require('mongoose');
const Bookmark = require('../models/Bookmark');
const Blog = require('../models/Blog');

async function getBookmarks(req, res, next) {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate({
        path: 'blog',
        populate: [
          { path: 'author', select: 'name avatar' },
          { path: 'category', select: 'name slug' },
        ],
      })
      .sort({ createdAt: -1 });

    // Skip bookmarks whose blog was deleted in the meantime.
    const data = bookmarks
      .filter((bookmark) => bookmark.blog)
      .map((bookmark) => ({ ...bookmark.toObject(), isBookmarked: true }));

    return res.status(200).json({
      success: true,
      message: 'Bookmarks fetched successfully',
      data,
      meta: { total: data.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function addBookmark(req, res, next) {
  try {
    const { blogId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(blogId)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const blog = await Blog.findOne({ _id: blogId, status: 'published' }).select('_id');

    if (!blog) {
      return res.status(404).json({ success: false, message: 'Blog not found' });
    }

    const existing = await Bookmark.findOne({ blog: blogId, user: req.user._id });

    if (existing) {
      return res.status(400).json({ success: false, message: 'Blog is already bookmarked' });
    }

    const bookmark = await Bookmark.create({ blog: blogId, user: req.user._id });

    return res.status(201).json({
      success: true,
      message: 'Blog bookmarked',
      data: bookmark,
    });
  } catch (error) {
    return next(error);
  }
}

async function removeBookmark(req, res, next) {
  try {
    const { blogId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(blogId)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const existing = await Bookmark.findOne({ blog: blogId, user: req.user._id });

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Bookmark not found' });
    }

    await existing.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Bookmark removed',
    });
  } catch (error) {
    return next(error);
  }
}

async function checkBookmark(req, res, next) {
  try {
    const { blogId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(blogId)) {
      return res.status(400).json({ success: false, message: 'Invalid blog id' });
    }

    const found = await Bookmark.exists({ blog: blogId, user: req.user._id });

    return res.status(200).json({
      success: true,
      message: 'Bookmark status fetched',
      data: { bookmarked: Boolean(found) },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getBookmarks, addBookmark, removeBookmark, checkBookmark };