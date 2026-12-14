const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { avatarUpload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/profile', protect, userController.getProfile);

router.patch('/profile', protect, userController.updateProfile);
router.put('/profile', protect, userController.updateProfile);

router.post('/avatar', protect, avatarUpload, userController.uploadAvatarHandler);

router.get('/authors', userController.getAuthors);

// These two come last because :id would match fixed segments otherwise.
router.get('/:id', userController.getPublicProfile);
router.get('/:id/blogs', userController.getAuthorBlogs);

module.exports = router;