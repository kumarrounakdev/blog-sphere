const mongoose = require('mongoose');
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

async function getInquiries(req, res, next) {
  try {
    const filter = {};

    if (['new', 'read', 'resolved'].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const [inquiries, newCount] = await Promise.all([
      ContactMessage.find(filter).sort({ createdAt: -1 }),
      ContactMessage.countDocuments({ status: 'new' }),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Inquiries fetched successfully',
      data: inquiries,
      meta: { total: inquiries.length, newCount },
    });
  } catch (error) {
    return next(error);
  }
}

async function updateInquiryStatus(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid inquiry id' });
    }

    const { status } = req.body;

    if (!['new', 'read', 'resolved'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be new, read or resolved',
      });
    }

    const inquiry = await ContactMessage.findByIdAndUpdate(id, { status }, { new: true });

    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Inquiry status updated',
      data: inquiry,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { createInquiry, getInquiries, updateInquiryStatus };
