const mongoose = require('mongoose');
const { slugify, buildUniqueSlug } = require('../utils/slugify');
const escapeRegex = require('../utils/escapeRegex');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      maxlength: [200, 'Description cannot exceed 200 characters'],
      default: '',
    },
    icon: {
      type: String,
      maxlength: [4, 'Icon cannot exceed 4 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

// Blog creation calls this when the author types a new topic name.
categorySchema.statics.findOrCreate = async function findOrCreate(rawName) {
  const name = String(rawName || '').trim().replace(/\s+/g, ' ');

  if (!name) {
    return null;
  }

  if (name.length > 40) {
    const error = new Error('Category name cannot exceed 40 characters');
    error.statusCode = 400;
    throw error;
  }

  // Match the same name regardless of capitalisation.
  const existing = await this.findOne({
    name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' },
  });

  if (existing) {
    return existing;
  }

  const slug = await buildUniqueSlug(this, name);

  try {
    return await this.create({ name, slug });
  } catch (error) {
    // Two requests can race to create the same category.
    if (error.code === 11000) {
      const raced = await this.findOne({ slug: slugify(name) });
      if (raced) {
        return raced;
      }
    }
    throw error;
  }
};

module.exports = mongoose.model('Category', categorySchema);