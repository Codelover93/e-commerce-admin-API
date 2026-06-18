const express = require('express');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  toggleProductStatus,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { validateObjectId } = require('../validators/commonValidator');
const {
  createProductValidator,
  updateProductValidator,
  updateStockValidator,
  productQueryValidator,
} = require('../validators/productValidator');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/', productQueryValidator, validate, getAllProducts);
router.get('/:id', validateObjectId('id'), validate, getProductById);
router.post('/', createProductValidator, validate, createProduct);
router.put('/:id', [...validateObjectId('id'), ...updateProductValidator], validate, updateProduct);
router.delete('/:id', validateObjectId('id'), validate, deleteProduct);
router.patch('/:id/stock', [...validateObjectId('id'), ...updateStockValidator], validate, updateStock);
router.patch('/:id/toggle', validateObjectId('id'), validate, toggleProductStatus);

module.exports = router;
