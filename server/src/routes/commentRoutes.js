const express = require('express');
const commentController = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/my', protect, commentController.getMyComments);

router.patch('/:id', protect, commentController.updateComment);
router.put('/:id', protect, commentController.updateComment);

router.delete('/:id', protect, commentController.deleteComment);

router.post('/:id/flag', protect, commentController.flagComment);

module.exports = router;