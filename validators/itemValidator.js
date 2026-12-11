const { body, param, query } = require('express-validator');

const itemIdValidator = [
  param('id').isMongoId().withMessage('ID barang tidak valid')
];

const listItemValidator = [
  query('category').optional().isMongoId().withMessage('Filter category harus berupa MongoDB ID valid'),
  query('condition')
    .optional()
    .isIn(['good', 'minor_damage', 'major_damage'])
    .withMessage('Condition tidak valid'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page minimal 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit antara 1 sampai 100')
];

const createItemValidator = [
  body('name').trim().notEmpty().withMessage('Nama barang wajib diisi'),
  body('description').trim().notEmpty().withMessage('Deskripsi barang wajib diisi'),
  body('stock').isInt({ min: 0 }).withMessage('Stok minimal 0'),
  body('condition')
    .optional()
    .isIn(['good', 'minor_damage', 'major_damage'])
    .withMessage('Kondisi barang tidak valid'),
  body('imageUrl').optional().isString(),
  body('category').isMongoId().withMessage('ID kategori wajib valid')
];

const updateItemValidator = [
  ...itemIdValidator,
  body('name').optional().trim().notEmpty().withMessage('Nama barang tidak boleh kosong'),
  body('description').optional().trim().notEmpty().withMessage('Deskripsi barang tidak boleh kosong'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stok minimal 0'),
  body('condition')
    .optional()
    .isIn(['good', 'minor_damage', 'major_damage'])
    .withMessage('Kondisi barang tidak valid'),
  body('imageUrl').optional().isString(),
  body('category').optional().isMongoId().withMessage('ID kategori tidak valid')
];

module.exports = {
  itemIdValidator,
  listItemValidator,
  createItemValidator,
  updateItemValidator
};