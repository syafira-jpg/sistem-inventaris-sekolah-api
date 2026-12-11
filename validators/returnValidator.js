const { body, param } = require('express-validator');

const returnIdValidator = [
  param('id').isMongoId().withMessage('ID pengembalian tidak valid')
];

const createReturnValidator = [
  body('loanId').isMongoId().withMessage('loanId wajib berupa MongoDB ID valid'),
  body('condition')
    .optional()
    .isIn(['good', 'minor_damage', 'major_damage'])
    .withMessage('Kondisi barang saat dikembalikan tidak valid'),
  body('notes').optional().isString().withMessage('Catatan harus berupa teks')
];

const verifyReturnValidator = [
  ...returnIdValidator,
  body('status')
    .isIn(['verified', 'rejected'])
    .withMessage('Status verifikasi harus "verified" atau "rejected"'),
  body('notes').optional().isString().withMessage('Catatan harus berupa teks')
];

module.exports = {
  returnIdValidator,
  createReturnValidator,
  verifyReturnValidator
};