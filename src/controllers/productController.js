const Product = require('../models/Product');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// GET /api/admin/products
const getAllProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, category, isActive, isFeatured, sortBy = 'createdAt', order = 'desc' } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (category) filter.category = category;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (isFeatured !== undefined) filter.isFeatured = isFeatured === 'true';

    const sortOrder = order === 'asc' ? 1 : -1;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    return successResponse(res, 200, 'Products fetched.', {
      products,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) return errorResponse(res, 404, 'Product not found.');
    return successResponse(res, 200, 'Product fetched.', { product });
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/products
const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    await product.populate('category', 'name slug');
    return successResponse(res, 201, 'Product created.', { product });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('category', 'name slug');
    if (!product) return errorResponse(res, 404, 'Product not found.');
    return successResponse(res, 200, 'Product updated.', { product });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return errorResponse(res, 404, 'Product not found.');
    return successResponse(res, 200, 'Product deleted.');
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/products/:id/stock
const updateStock = async (req, res, next) => {
  try {
    const { stock } = req.body;
    if (stock === undefined || stock < 0) {
      return errorResponse(res, 400, 'Valid stock value is required.');
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock },
      { new: true, runValidators: true }
    );
    if (!product) return errorResponse(res, 404, 'Product not found.');
    return successResponse(res, 200, 'Stock updated.', { product });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/products/:id/toggle
const toggleProductStatus = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return errorResponse(res, 404, 'Product not found.');

    product.isActive = !product.isActive;
    await product.save();

    return successResponse(res, 200, `Product ${product.isActive ? 'activated' : 'deactivated'}.`, { product });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct, updateStock, toggleProductStatus };
