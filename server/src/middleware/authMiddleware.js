const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Require a valid bearer token and load the matching user onto req.user.
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';

    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Please log in to continue' });
    }

    const token = header.split(' ')[1];
    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Your session expired, please log in again' });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'The account for this token no longer exists' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ success: false, message: 'Your account has been suspended' });
    }

    if ((decoded.tv || 0) !== (user.tokenVersion || 0)) {
      return res.status(401).json({ success: false, message: 'Session ended, please log in again' });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

// Like protect, but a missing or invalid token just leaves req.user unset.
// Public pages use it to add per-user flags without requiring a login.
async function optionalAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';

    if (!header.startsWith('Bearer ')) {
      return next();
    }

    try {
      const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (user && !user.isSuspended && (decoded.tv || 0) === (user.tokenVersion || 0)) {
        req.user = user;
      }
    } catch {
      // A broken token simply means the visitor is anonymous here.
    }

    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { protect, optionalAuth };