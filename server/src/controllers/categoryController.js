const Category = require('../models/Category');
const Blog = require('../models/Blog');

// One aggregation returns every category with its published blog count.
async function getCategories(req, res, next) {
  try {
    const categories = await Category.aggregate([
      {
        $lookup: {
          from: 'blogs',
          let: { categoryId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$category', '$$categoryId'] },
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
          slug: 1,
          description: 1,
          icon: 1,
          createdAt: 1,
          blogCount: { $ifNull: [{ $arrayElemAt: ['$published.count', 0] }, 0] },
        },
      },
      { $sort: { name: 1 } },
    ]);

    return res.status(200).json({
      success: true,
      message: 'Categories fetched successfully',
      data: categories,
      meta: { total: categories.length },
    });
  } catch (error) {
    return next(error);
  }
}

async function getCategoryBySlug(req, res, next) {
  try {
    const category = await Category.findOne({ slug: req.params.slug.toLowerCase() });

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const blogCount = await Blog.countDocuments({
      category: category._id,
      status: 'published',
    });

    return res.status(200).json({
      success: true,
      message: 'Category fetched successfully',
      data: { ...category.toObject(), blogCount },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getCategories, getCategoryBySlug };