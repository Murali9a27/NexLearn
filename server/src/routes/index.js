const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);

router.get('/health', (req, res) =>
  res.json({ success: true, message: 'OK', timestamp: new Date().toISOString() })
);

module.exports = router;
