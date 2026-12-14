const express = require('express');
const blogController = require('../controllers/blogController');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { coverUpload, avatarUpload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/cover', protect, coverUpload, blogController.uploadCoverHandler);

// Alias for /users/avatar so the client has one uploads namespace too.
router.post('/avatar', protect, avatarUpload, userController.uploadAvatarHandler);

module.exports = router;