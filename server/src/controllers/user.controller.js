const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { uploadAvatar, destroyAsset } = require('../services/cloudinary.service');

// PATCH /users/me
const updateMyProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'bio'];
  const updates = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json(new ApiResponse(200, { user }, 'Profile updated'));
});

// PATCH /users/me/avatar
const updateMyAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file provided');

  // Upload new avatar (overwrites in Cloudinary by public_id)
  const result = await uploadAvatar(req.file.buffer, req.user._id.toString());

  // Save url + public_id on user. Overwrite handles the old asset for us.
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { 'avatar.url': result.secure_url, 'avatar.public_id': result.public_id },
    { new: true }
  );

  res.json(new ApiResponse(200, { user }, 'Avatar updated'));
});

// DELETE /users/me/avatar
const deleteMyAvatar = asyncHandler(async (req, res) => {
  if (req.user.avatar?.public_id) {
    await destroyAsset(req.user.avatar.public_id);
  }
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: { url: '', public_id: '' } },
    { new: true }
  );
  res.json(new ApiResponse(200, { user }, 'Avatar removed'));
});

// --- Admin endpoints below ---

// GET /users
const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, search, role, isActive, sort } = req.query;
  const filter = {};

  if (role) filter.role = role;
  if (typeof isActive === 'boolean') filter.isActive = isActive;
  if (search) {
    const re = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: re }, { email: re }];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    name: { name: 1 },
  };

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter).sort(sortMap[sort]).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json(
    new ApiResponse(200, { users }, 'Users retrieved', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    })
  );
});

// GET /users/:id
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  res.json(new ApiResponse(200, { user }));
});

// PATCH /users/:id/role
const changeUserRole = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, "You can't change your own role");
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true, runValidators: true }
  );
  if (!user) throw new ApiError(404, 'User not found');

  res.json(new ApiResponse(200, { user }, `Role updated to ${req.body.role}`));
});

// PATCH /users/:id/deactivate
const deactivateUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, "You can't deactivate yourself");
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: false, refreshToken: undefined },
    { new: true }
  );
  if (!user) throw new ApiError(404, 'User not found');

  res.json(new ApiResponse(200, { user }, 'User deactivated'));
});

// PATCH /users/:id/activate
const activateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: true },
    { new: true }
  );
  if (!user) throw new ApiError(404, 'User not found');

  res.json(new ApiResponse(200, { user }, 'User activated'));
});

module.exports = {
  updateMyProfile,
  updateMyAvatar,
  deleteMyAvatar,
  listUsers,
  getUserById,
  changeUserRole,
  deactivateUser,
  activateUser,
};
