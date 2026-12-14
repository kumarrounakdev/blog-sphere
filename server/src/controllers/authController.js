const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { createResetToken, sendResetEmail, hashToken } = require('../utils/mailer');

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

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    // The same message for an unknown email and a wrong password.
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ success: false, message: 'Your account has been suspended' });
    }

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: {
        user: user.toSafeJSON(),
        token: generateToken(user),
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    message: 'Current user fetched',
    data: req.user.toSafeJSON(),
  });
}

async function logout(req, res, next) {
  try {
    await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } });

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
      data: { loggedOut: true },
    });
  } catch (error) {
    return next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'currentPassword and newPassword are required',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const match = await user.comparePassword(currentPassword);

    if (!match) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully',
      data: { token: generateToken(user) },
    });
  } catch (error) {
    return next(error);
  }
}

async function verifyToken(req, res, next) {
  try {
    return res.status(200).json({
      success: true,
      message: 'Token is valid',
      data: { valid: true, user: req.user.toSafeJSON() },
    });
  } catch (error) {
    return next(error);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Same message either way so nobody can guess which emails exist.
      return res.status(200).json({
        success: true,
        message: 'If an account exists for that email, a reset link has been sent',
      });
    }

    const rawToken = createResetToken();
    user.resetPasswordToken = hashToken(rawToken);
    user.resetPasswordExpire = new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const link = await sendResetEmail({ to: user.email, name: user.name, rawToken });
    const data = { expiresInMinutes: 30 };

    // In development we return the link so testing is easy.
    if (process.env.NODE_ENV !== 'production') {
      data.devResetLink = link;
    }

    return res.status(200).json({
      success: true,
      message: 'If an account exists for that email, a reset link has been sent',
      data,
    });
  } catch (error) {
    return next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ success: false, message: 'token and newPassword are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }

    const user = await User.findOne({
      resetPasswordToken: hashToken(token),
      resetPasswordExpire: { $gt: new Date() },
    }).select('+resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Reset token is invalid or has expired' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully',
      data: { token: generateToken(user) },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  getMe,
  logout,
  changePassword,
  verifyToken,
  forgotPassword,
  resetPassword,
};