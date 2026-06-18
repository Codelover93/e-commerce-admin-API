const express = require('express');
const {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { validateObjectId } = require('../validators/commonValidator');
const { createCategoryValidator, updateCategoryValidator, categoryQueryValidator } = require('../validators/categoryValidator');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/', categoryQueryValidator, validate, getAllCategories);
router.get('/:id', validateObjectId('id'), validate, getCategoryById);
router.post('/', createCategoryValidator, validate, createCategory);
router.put('/:id', [...validateObjectId('id'), ...updateCategoryValidator], validate, updateCategory);
router.delete('/:id', validateObjectId('id'), validate, deleteCategory);

module.exports = router;
