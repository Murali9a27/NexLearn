const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const {
  generateAuthTokens,
  verifyRefreshToken,
  signAccessToken,
} = require('../utils/jwt');
const {
  sendWelcomeEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require('../services/email.service');

// Cookie options — keep refresh token httpOnly
const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7d
  path: '/api/v1/auth',
};

const setRefreshCookie = (res, token) =>
  res.cookie('refreshToken', token, refreshCookieOptions);

const clearRefreshCookie = (res) =>
  res.clearCookie('refreshToken', { ...refreshCookieOptions, maxAge: 0 });

const hashToken = (raw) => crypto.createHash('sha256').update(raw).digest('hex');

// POST /auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'Email already in use');

  const user = await User.create({ name, email, password, role });

  const rawToken = user.createEmailVerificationToken();
  await user.save();

  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${rawToken}`;
  // Fire-and-log; don't block the response if SMTP is slow
  sendWelcomeEmail(user, verifyUrl).catch((err) =>
    console.error('[register] welcome email failed:', err.message)
  );

  const { accessToken, refreshToken } = generateAuthTokens(user);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  setRefreshCookie(res, refreshToken);

  res
    .status(201)
    .json(new ApiResponse(201, { user, accessToken }, 'Registration successful. Check your inbox to verify your email.'));
});

// POST /auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.isActive) throw new ApiError(401, 'Invalid credentials');

  const ok = await user.comparePassword(password);
  if (!ok) throw new ApiError(401, 'Invalid credentials');

  const { accessToken, refreshToken } = generateAuthTokens(user);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  setRefreshCookie(res, refreshToken);

  res.json(new ApiResponse(200, { user, accessToken }, 'Login successful'));
});

// POST /auth/logout
const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    req.user.refreshToken = undefined;
    await req.user.save({ validateBeforeSave: false });
  }
  clearRefreshCookie(res);
  res.json(new ApiResponse(200, null, 'Logged out'));
});

// POST /auth/refresh-token
const refreshAccessToken = asyncHandler(async (req, res) => {
  const incoming = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!incoming) throw new ApiError(401, 'No refresh token');

  let decoded;
  try {
    decoded = verifyRefreshToken(incoming);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== incoming) {
    throw new ApiError(401, 'Refresh token revoked');
  }

  const accessToken = signAccessToken({ id: user._id.toString(), role: user.role });
  res.json(new ApiResponse(200, { accessToken }, 'Token refreshed'));
});

// GET /auth/me
const me = asyncHandler(async (req, res) => {
  res.json(new ApiResponse(200, { user: req.user }));
});

// POST /auth/verify-email/:token
const verifyEmail = asyncHandler(async (req, res) => {
  const hashed = hashToken(req.params.token);

  const user = await User.findOne({
    emailVerificationToken: hashed,
    emailVerificationExpires: { $gt: Date.now() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) throw new ApiError(400, 'Invalid or expired verification token');

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  res.json(new ApiResponse(200, null, 'Email verified'));
});

// POST /auth/resend-verification
const resendVerification = asyncHandler(async (req, res) => {
  const user = req.user;
  if (user.isEmailVerified) throw new ApiError(400, 'Email already verified');

  const rawToken = user.createEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${rawToken}`;
  await sendVerificationEmail(user, verifyUrl);

  res.json(new ApiResponse(200, null, 'Verification email sent'));
});

// POST /auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always respond the same to avoid email enumeration
  const genericMsg = 'If an account exists, a reset link has been sent.';

  if (user) {
    const rawToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;
    try {
      await sendPasswordResetEmail(user, resetUrl);
    } catch (err) {
      // Roll back token if email failed so user can try again
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });
      throw new ApiError(500, 'Could not send reset email. Try again later.');
    }
  }

  res.json(new ApiResponse(200, null, genericMsg));
});

// POST /auth/reset-password/:token
const resetPassword = asyncHandler(async (req, res) => {
  const hashed = hashToken(req.params.token);

  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) throw new ApiError(400, 'Invalid or expired reset token');

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  user.refreshToken = undefined; // force re-login on other devices
  await user.save();

  clearRefreshCookie(res);
  res.json(new ApiResponse(200, null, 'Password reset. Please log in again.'));
});

// POST /auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const ok = await user.comparePassword(currentPassword);
  if (!ok) throw new ApiError(400, 'Current password is incorrect');

  user.password = newPassword;
  user.refreshToken = undefined;
  await user.save();

  clearRefreshCookie(res);
  res.json(new ApiResponse(200, null, 'Password changed. Please log in again.'));
});

module.exports = {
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
};
