const { body, param } = require('express-validator');

const loanIdValidator = [
  param('id').isMongoId().withMessage('ID peminjaman tidak valid')
];

const createLoanValidator = [
  body('itemId').isMongoId().withMessage('itemId wajib berupa MongoDB ID valid'),
  body('quantity')
    .isInt({ min: 1 })
    .withMessage('Jumlah pinjam (quantity) minimal 1'),
  body('dueDate')
    .isISO8601()
    .withMessage('dueDate harus berupa format tanggal valid (ISO8601)'),
  body('notes').optional().isString().withMessage('Catatan harus berupa teks')
];

const updateLoanStatusValidator = [
  ...loanIdValidator,
  body('status')
    .isIn(['approved', 'rejected', 'borrowed', 'returned', 'overdue'])
    .withMessage('Status peminjaman tidak valid'),
  body('notes').optional().isString().withMessage('Catatan harus berupa teks')
];

module.exports = {
  loanIdValidator,
  createLoanValidator,
  updateLoanStatusValidator
};