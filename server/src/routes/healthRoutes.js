const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// Liveness probe for the client, deployments and uptime monitors.
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'BlogSphere API is running',
    data: {
      status: 'ok',
      uptime: `${Math.floor(process.uptime())}s`,
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    },
  });
});

module.exports = router;