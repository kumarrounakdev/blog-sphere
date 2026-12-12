const express = require('express');
const bookmarkController = require('../controllers/bookmarkController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Every bookmark route needs a logged in user.
router.use(protect);

router.get('/', bookmarkController.getBookmarks);

router.get('/check/:blogId', bookmarkController.checkBookmark);

// Accept POST /bookmarks with { blogId } as well as the explicit path,
// because the controller reads the id from the URL params.
function bodyBlogId(req, res, next) {
  if (!req.params.blogId) {
    req.params.blogId = req.body ? req.body.blogId : undefined;
  }

  return next();
}

router.post('/', bodyBlogId, bookmarkController.addBookmark);

router.get('/:blogId', bookmarkController.checkBookmark);
router.post('/:blogId', bookmarkController.addBookmark);
router.delete('/:blogId', bookmarkController.removeBookmark);

module.exports = router;