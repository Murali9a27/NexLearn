const express = require('express');
const router = express.Router();

const verifyJWT = require('../middleware/auth');
const requireRole = require('../middleware/role');
const validate = require('../middleware/validate');
const { imageUpload, handleMulterError } = require('../middleware/upload');
const {
  updateProfileSchema,
  changeRoleSchema,
  userIdParam,
  listUsersSchema,
} = require('../validators/user.validator');
const {
  updateMyProfile,
  updateMyAvatar,
  deleteMyAvatar,
  listUsers,
  getUserById,
  changeUserRole,
  deactivateUser,
  activateUser,
} = require('../controllers/user.controller');

// All user routes require auth
router.use(verifyJWT);

// --- Self-service ---
router.patch('/me', validate(updateProfileSchema), updateMyProfile);
router.patch('/me/avatar', imageUpload.single('avatar'), handleMulterError, updateMyAvatar);
router.delete('/me/avatar', deleteMyAvatar);

// --- Admin only ---
router.use(requireRole('admin'));

router.get('/', validate(listUsersSchema), listUsers);
router.get('/:id', validate(userIdParam), getUserById);
router.patch('/:id/role', validate(changeRoleSchema), changeUserRole);
router.patch('/:id/deactivate', validate(userIdParam), deactivateUser);
router.patch('/:id/activate', validate(userIdParam), activateUser);

module.exports = router;
