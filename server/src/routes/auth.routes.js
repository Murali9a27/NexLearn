const express = require('express');
const router = express.Router();

const verifyJWT = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authLimiter, passwordResetLimiter } = require('../middleware/rateLimiter');
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  verifyEmailSchema,
} = require('../validators/auth.validator');
const {
  register,
  login,
  logout,
  refreshAccessToken,
  me,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  changePassword,
} = require('../controllers/auth.controller');

// Public, rate-limited
router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh-token', refreshAccessToken);
router.post('/verify-email/:token', validate(verifyEmailSchema), verifyEmail);

router.post(
  '/forgot-password',
  passwordResetLimiter,
  validate(forgotPasswordSchema),
  forgotPassword
);
router.post(
  '/reset-password/:token',
  passwordResetLimiter,
  validate(resetPasswordSchema),
  resetPassword
);

// Authenticated
router.post('/logout', verifyJWT, logout);
router.get('/me', verifyJWT, me);
router.post('/resend-verification', verifyJWT, resendVerification);
router.post('/change-password', verifyJWT, validate(changePasswordSchema), changePassword);

module.exports = router;
