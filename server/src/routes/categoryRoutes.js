const express = require('express');
const categoryController = require('../controllers/categoryController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/', categoryController.getCategories);

router.post('/', protect, authorizeRoles('admin'), categoryController.createCategory);

router.put('/:id', protect, authorizeRoles('admin'), categoryController.updateCategory);

router.delete('/:id', protect, authorizeRoles('admin'), categoryController.deleteCategory);

router.get('/:slug', categoryController.getCategoryBySlug);

module.exports = router;