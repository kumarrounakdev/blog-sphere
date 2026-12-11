const mongoose = require('mongoose');
const Category = require('../models/Category');
const Blog = require('../models/Blog');
const { buildUniqueSlug } = require('../utils/slugify');
const escapeRegex = require('../utils/escapeRegex');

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

// Case-insensitive name lookup, optionally ignoring the category being edited.
function findByName(name, excludeId) {
  const query = {
    name: { $regex: `^${escapeRegex(name.trim())}$`, $options: 'i' },
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Category.findOne(query);
}

async function createCategory(req, res, next) {
  try {
    const { name, description = '', icon = '' } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    if (await findByName(name)) {
      return res.status(400).json({ success: false, message: 'Category already exists' });
    }

    const category = await Category.create({
      name: name.trim(),
      slug: await buildUniqueSlug(Category, name),
      description,
      icon: String(icon).trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid category id' });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const { name, description, icon } = req.body;

    if (name !== undefined && name.trim() && name.trim() !== category.name) {
      if (await findByName(name, category._id)) {
        return res.status(400).json({ success: false, message: 'Category already exists' });
      }

      category.name = name.trim();
      category.slug = await buildUniqueSlug(Category, name, category._id);
    }

    if (description !== undefined) {
      category.description = description;
    }

    if (icon !== undefined) {
      category.icon = String(icon).trim();
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: category,
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid category id' });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const blogsUsing = await Blog.countDocuments({ category: category._id });

    if (blogsUsing > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete: ${blogsUsing} blog(s) still use this category`,
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};