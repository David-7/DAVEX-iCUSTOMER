const express = require('express');
const router = express.Router();
const {
  createUser, getUsers, getUser, updateUser,
  resetPassword, toggleUserStatus, getUserStats,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { validateCreateUser } = require('../validators/authValidator');

router.use(protect);

router.get('/stats', authorize('admin', 'supervisor'), getUserStats);
router.route('/')
  .get(authorize('admin', 'supervisor'), getUsers)
  .post(authorize('admin'), validateCreateUser, createUser);

router.route('/:id')
  .get(authorize('admin', 'supervisor'), getUser)
  .put(authorize('admin'), updateUser);

router.put('/:id/reset-password', authorize('admin'), resetPassword);
router.put('/:id/toggle-status', authorize('admin'), toggleUserStatus);

module.exports = router;
