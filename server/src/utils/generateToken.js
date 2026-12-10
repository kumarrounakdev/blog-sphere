const jwt = require('jsonwebtoken');

// Sign a token after register or login. `tv` mirrors tokenVersion so a logout
// can invalidate every token issued before it.
function generateToken(user) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is missing. Add it to server/.env.');
  }

  return jwt.sign(
    { id: user._id.toString(), role: user.role, tv: user.tokenVersion || 0 },
    secret,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
}

module.exports = generateToken;