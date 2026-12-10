const User = require('../models/User');
const generateToken = require('../utils/generateToken');

async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required' });
    }

    // Admin can never be chosen during signup.
    if (role !== undefined && role !== 'reader' && role !== 'author') {
      return res.status(400).json({ success: false, message: 'Role must be reader or author' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const user = await User.create({ name, email, password, role: role || 'reader' });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        user: user.toSafeJSON(),
        token: generateToken(user),
      },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register };