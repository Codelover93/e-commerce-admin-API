const express = require('express');
const {
  getAllUsers,
  getUserById,
  toggleUserStatus,
  updateUser,
  deleteUser,
  getUserOrders,
} = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { validateObjectId, validatePagination } = require('../validators/commonValidator');
const { updateUserValidator, userQueryValidator } = require('../validators/userValidator');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/', userQueryValidator, validate, getAllUsers);
router.get('/:id', validateObjectId('id'), validate, getUserById);
router.get('/:id/orders', [...validateObjectId('id'), ...validatePagination], validate, getUserOrders);
router.put('/:id', [...validateObjectId('id'), ...updateUserValidator], validate, updateUser);
router.patch('/:id/toggle', validateObjectId('id'), validate, toggleUserStatus);
router.delete('/:id', validateObjectId('id'), validate, deleteUser);

module.exports = router;
