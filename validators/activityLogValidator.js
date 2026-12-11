const { body, query } = require('express-validator');

const listActivityLogValidator = [
  query('source')
    .optional()
    .isIn(['internal', 'external'])
    .withMessage('Filter source harus "internal" atau "external"'),
  query('activityType').optional().isString().trim(),
  query('startDate').optional().isISO8601().withMessage('startDate harus berupa format tanggal valid (ISO8601)'),
  query('endDate').optional().isISO8601().withMessage('endDate harus berupa format tanggal valid (ISO8601)'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page minimal 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit antara 1 sampai 100')
];

const externalActivityValidator = [
  body('activityType').trim().notEmpty().withMessage('activityType wajib diisi'),
  body('description').trim().notEmpty().withMessage('description wajib diisi'),
  body('userId').optional().isMongoId().withMessage('userId harus berupa MongoDB ID valid')
];

module.exports = {
  listActivityLogValidator,
  externalActivityValidator
};