const User = require('../models/User');

async function getProfile(req, res, next) {
  try {
    return res.status(200).json({
      success: true,
      message: 'Profile fetched',
      data: req.user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { name, bio, avatar, socialLinks, role } = req.body;
    const user = await User.findById(req.user._id);

    if (role !== undefined && role !== user.role) {
      if (!['reader', 'author', 'admin'].includes(role)) {
        return res.status(400).json({
          success: false,
          message: 'Role must be reader, author or admin',
        });
      }

      if (role === 'admin' && user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Only an admin can grant admin access',
        });
      }

      if (user.role === 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Admin roles are managed from the admin panel',
        });
      }

      user.role = role;
    }

    if (name !== undefined) {
      user.name = name;
    }

    if (bio !== undefined) {
      user.bio = bio;
    }

    if (avatar !== undefined) {
      user.avatar = avatar;
    }

    if (socialLinks !== undefined && typeof socialLinks === 'object' && socialLinks !== null) {
      const current = user.socialLinks || {};

      user.socialLinks = {
        github: socialLinks.github === undefined || socialLinks.github === null
          ? current.github || ''
          : socialLinks.github,
        twitter: socialLinks.twitter === undefined || socialLinks.twitter === null
          ? current.twitter || ''
          : socialLinks.twitter,
        linkedin: socialLinks.linkedin === undefined || socialLinks.linkedin === null
          ? current.linkedin || ''
          : socialLinks.linkedin,
      };
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user.toSafeJSON(),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getProfile, updateProfile };
