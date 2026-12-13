const ContactMessage = require('../models/ContactMessage');

async function createInquiry(req, res, next) {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, subject and message are required',
      });
    }

    const inquiry = await ContactMessage.create({ name, email, subject, message });

    return res.status(201).json({
      success: true,
      message: 'Message sent successfully. We will get back to you soon.',
      data: { _id: inquiry._id },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createInquiry };
