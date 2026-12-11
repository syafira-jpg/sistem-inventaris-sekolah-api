const { body, param } = require('express-validator');

const categoryIdValidator = [
  param('id').isMongoId().withMessage('ID kategori tidak valid')
];

const createCategoryValidator = [
  body('name').trim().notEmpty().withMessage('Nama kategori wajib diisi'),
  body('description').optional().isString().withMessage('Deskripsi harus berupa teks')
];

const updateCategoryValidator = [
  ...categoryIdValidator,
  body('name').optional().trim().notEmpty().withMessage('Nama kategori tidak boleh kosong'),
  body('description').optional().isString().withMessage('Deskripsi harus berupa teks')
];

module.exports = {
  categoryIdValidator,
  createCategoryValidator,
  updateCategoryValidator
};