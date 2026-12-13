const express = require('express');
const inquiryController = require('../controllers/inquiryController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// Everything under /admin is for admins only.
router.use(protect, authorizeRoles('admin'));

router.get('/inquiries', inquiryController.getInquiries);
router.patch('/inquiries/:id/status', inquiryController.updateInquiryStatus);

module.exports = router;
