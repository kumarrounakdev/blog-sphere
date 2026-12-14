const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

// Make sure the folder exists before multer writes into it.
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename(req, file, cb) {
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    const ext = EXT_BY_MIME[file.mimetype] || '';
    cb(null, `${file.fieldname}-${unique}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  if (ALLOWED_MIME.includes(file.mimetype)) {
    return cb(null, true);
  }

  const error = new Error('Only JPEG, PNG or WebP images are permitted');
  error.statusCode = 400;
  return cb(error);
}

function uploader(maxMB) {
  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: maxMB * 1024 * 1024,
      files: 1,
    },
  });
}

const uploadCover = uploader(5).single('cover');
const uploadAvatar = uploader(2).single('avatar');

// Turn multer callback errors into normal JSON responses.
function handleUpload(middleware) {
  return (req, res, next) => {
    middleware(req, res, (error) => {
      if (!error) {
        return next();
      }

      if (error instanceof multer.MulterError) {
        const message = error.code === 'LIMIT_FILE_SIZE'
          ? 'File is too large'
          : `Upload failed: ${error.message}`;

        return res.status(400).json({ success: false, message });
      }

      return res.status(error.statusCode || 400).json({ success: false, message: error.message });
    });
  };
}

module.exports = {
  UPLOAD_DIR,
  coverUpload: handleUpload(uploadCover),
  avatarUpload: handleUpload(uploadAvatar),
};