const crypto = require('crypto');

// Store only a hash of the reset token in the database.
function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function createResetToken() {
  return crypto.randomBytes(32).toString('hex');
}

// This project has no mail service, so log the link for local use.
async function sendResetEmail({ to, name, rawToken }) {
  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim();
  const link = `${clientUrl}/reset-password?token=${rawToken}`;

  if (process.env.NODE_ENV !== 'test') {
    console.log('');
    console.log('---------------- PASSWORD RESET ----------------');
    console.log(`To:      ${to} (${name})`);
    console.log(`Link:    ${link}`);
    console.log('Expires: 30 minutes');
    console.log('------------------------------------------------');
    console.log('');
  }

  return link;
}

module.exports = { createResetToken, sendResetEmail, hashToken };
