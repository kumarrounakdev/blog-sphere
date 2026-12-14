const express = require('express');
const inquiryController = require('../controllers/inquiryController');
const { contactLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// The contact form is open to everyone.
router.post('/', contactLimiter, inquiryController.createInquiry);

module.exports = router;
