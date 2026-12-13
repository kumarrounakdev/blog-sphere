const express = require('express');
const adminController = require('../controllers/adminController');
const inquiryController = require('../controllers/inquiryController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// Everything under /admin is for admins only.
router.use(protect, authorizeRoles('admin'));

router.get('/stats', adminController.getStats);

router.get('/users', adminController.getUsers);

router.patch('/users/:id/role', adminController.changeUserRole);

router.patch('/users/:id/status', adminController.changeUserStatus);

router.get('/comments/flagged', adminController.getFlaggedComments);
router.patch('/comments/:id/dismiss', adminController.dismissFlag);

router.get('/blogs', adminController.getAdminBlogs);
router.patch('/blogs/:id/feature', adminController.toggleFeatureBlog);
router.delete('/blogs/:id', adminController.adminDeleteBlog);

router.get('/inquiries', inquiryController.getInquiries);
router.patch('/inquiries/:id/status', inquiryController.updateInquiryStatus);

module.exports = router;
