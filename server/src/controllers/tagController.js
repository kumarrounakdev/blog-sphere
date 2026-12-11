const Blog = require('../models/Blog');

async function getTags(req, res, next) {
  try {
    const raw = await Blog.distinct('tags', { status: 'published' });
    const tags = raw.filter(Boolean).sort();

    return res.status(200).json({
      success: true,
      message: 'Tags fetched successfully',
      data: tags,
      meta: { total: tags.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function getPopularTags(req, res, next) {
  try {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 15, 1), 50);

    const tags = await Blog.aggregate([
      { $match: { status: 'published', tags: { $exists: true, $ne: [] } } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: limit },
      { $project: { _id: 0, tag: '$_id', count: 1 } },
    ]);

    return res.status(200).json({
      success: true,
      message: 'Popular tags fetched successfully',
      data: tags,
      meta: { total: tags.length },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getTags, getPopularTags };