const express = require('express');
const blogController = require('../controllers/blogController');
const commentController = require('../controllers/commentController');
const likeController = require('../controllers/likeController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Public reads still recognise a token, so they can add per-user flags.
router.get('/', optionalAuth, blogController.getBlogs);

// Fixed paths must stay above "/:id".
router.get('/featured', blogController.getFeaturedBlogs);
router.get('/trending', blogController.getTrendingBlogs);
router.get('/recent', optionalAuth, blogController.getRecentBlogs);
router.get('/slug/:slug', optionalAuth, blogController.getBlogBySlug);

router.get('/my/all', protect, blogController.getMyBlogs);
router.get('/my/drafts', protect, blogController.getMyDrafts);
router.get('/my/stats', protect, blogController.getMyStats);

router.get('/:id/comments', commentController.getComments);
router.post('/:id/comments', protect, commentController.addComment);

router.post('/:id/like', protect, likeController.likeBlog);
router.delete('/:id/like', protect, likeController.unlikeBlog);
router.get('/:id/like-status', protect, likeController.getLikeStatus);
router.get('/:id/likers', likeController.getLikers);

router.get('/:id/related', blogController.getRelatedBlogs);
router.post('/:id/view', blogController.incrementView);

router.post('/', protect, blogController.createBlog);
router.put('/:id', protect, blogController.updateBlog);
router.delete('/:id', protect, blogController.deleteBlog);
router.patch('/:id/publish', protect, blogController.publishBlog);
router.patch('/:id/unpublish', protect, blogController.unpublishBlog);

// Keep the id lookup last because it catches any single segment.
router.get('/:id', optionalAuth, blogController.getBlogById);

module.exports = router;