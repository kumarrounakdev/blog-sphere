const express = require('express');
const inquiryController = require('../controllers/inquiryController');

const router = express.Router();

// The contact form is open to everyone.
router.post('/', inquiryController.createInquiry);

module.exports = router;
