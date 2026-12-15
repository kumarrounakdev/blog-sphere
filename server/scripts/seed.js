require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');

const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Blog = require('../src/models/Blog');
const Comment = require('../src/models/Comment');
const Like = require('../src/models/Like');
const Bookmark = require('../src/models/Bookmark');
const ContactMessage = require('../src/models/ContactMessage');
const { slugify } = require('../src/utils/slugify');

async function clearCollections() {
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Blog.deleteMany({}),
    Comment.deleteMany({}),
    Like.deleteMany({}),
    Bookmark.deleteMany({}),
    ContactMessage.deleteMany({}),
  ]);
}

async function run() {
  await connectDB();

  console.log('Clearing existing collections...');
  await clearCollections();

  console.log('\nSeed complete.');
  await mongoose.connection.close();
}

run().catch(async (error) => {
  console.error('Seed failed:', error.message);
  console.error(error);
  try {
    await mongoose.connection.close();
  } catch {}
  process.exit(1);
});
