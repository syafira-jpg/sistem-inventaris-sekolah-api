const catchAsync = require('../utils/catchAsync');
const categoryService = require('../services/categoryService');

const getCategories = catchAsync(async (req, res) => {
  const categories = await categoryService.getAllCategories();
  res.status(200).json({
    success: true,
    data: { categories }
  });
});

const getCategory = catchAsync(async (req, res) => {
  const category = await categoryService.getCategoryById(req.params.id);
  res.status(200).json({
    success: true,
    data: { category }
  });
});

const createCategory = catchAsync(async (req, res) => {
  const category = await categoryService.createCategory(req.body, req.user._id.toString());
  res.status(201).json({
    success: true,
    message: 'Kategori berhasil dibuat',
    data: { category }
  });
});

const updateCategory = catchAsync(async (req, res) => {
  const category = await categoryService.updateCategory(
    req.params.id,
    req.body,
    req.user._id.toString()
  );
  res.status(200).json({
    success: true,
    message: 'Kategori berhasil diperbarui',
    data: { category }
  });
});

const deleteCategory = catchAsync(async (req, res) => {
  await categoryService.deleteCategory(req.params.id, req.user._id.toString());
  res.status(200).json({
    success: true,
    message: 'Kategori berhasil dihapus/diarsipkan'
  });
});

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory
};