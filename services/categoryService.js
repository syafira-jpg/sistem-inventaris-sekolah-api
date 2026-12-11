const Category = require('../models/Category');
const AppError = require('../utils/appError');

const getAllCategories = async () => {
  return Category.find({ archived: false }).sort({ created_at: -1 });
};

const getCategoryById = async (id) => {
  const category = await Category.findOne({ _id: id, archived: false });
  if (!category) {
    throw new AppError('Kategori tidak ditemukan', 404);
  }
  return category;
};

const createCategory = async ({ name, description }, actorId) => {
  const existing = await Category.findOne({ name: name.trim(), archived: false });
  if (existing) {
    throw new AppError('Nama kategori sudah digunakan', 409);
  }

  return Category.create({
    name: name.trim(),
    description: description || '',
    created_by: actorId,
    updated_by: actorId
  });
};

const updateCategory = async (id, { name, description }, actorId) => {
  const category = await getCategoryById(id);

  if (name !== undefined) category.name = name.trim();
  if (description !== undefined) category.description = description;
  category.updated_by = actorId;
  category.updated_at = new Date();

  await category.save();
  return category;
};

const deleteCategory = async (id, actorId) => {
  const category = await getCategoryById(id);
  category.archived = true;
  category.updated_by = actorId;
  category.updated_at = new Date();

  await category.save();
  return category;
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};