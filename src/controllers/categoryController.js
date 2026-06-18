const Category = require('../models/Category');
const Product = require('../models/Product');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// GET /api/admin/categories
const getAllCategories = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, isActive } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const [categories, total] = await Promise.all([
      Category.find(filter).populate('parent', 'name slug').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Category.countDocuments(filter),
    ]);

    return successResponse(res, 200, 'Categories fetched.', {
      categories,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/categories/:id
const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id).populate('parent', 'name slug');
    if (!category) return errorResponse(res, 404, 'Category not found.');
    return successResponse(res, 200, 'Category fetched.', { category });
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/categories
const createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    return successResponse(res, 201, 'Category created.', { category });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/categories/:id
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!category) return errorResponse(res, 404, 'Category not found.');
    return successResponse(res, 200, 'Category updated.', { category });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/categories/:id
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return errorResponse(res, 404, 'Category not found.');

    const productCount = await Product.countDocuments({ category: req.params.id });
    if (productCount > 0) {
      return errorResponse(res, 400, `Cannot delete category. ${productCount} product(s) are linked to it.`);
    }

    await category.deleteOne();
    return successResponse(res, 200, 'Category deleted.');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory };
