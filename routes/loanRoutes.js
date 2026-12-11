const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loanController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const {
  loanIdValidator,
  createLoanValidator,
  updateLoanStatusValidator
} = require('../validators/loanValidator');
const validate = require('../middlewares/validateMiddleware');

router.post('/', protect, createLoanValidator, validate, loanController.createLoan);
router.get('/my', protect, loanController.getMyLoans);
router.get('/', protect, restrictTo('admin'), loanController.getLoans);
router.get('/:id', protect, loanIdValidator, validate, loanController.getLoan);
router.patch(
  '/:id/status',
  protect,
  restrictTo('admin'),
  updateLoanStatusValidator,
  validate,
  loanController.updateLoanStatus
);

module.exports = router;