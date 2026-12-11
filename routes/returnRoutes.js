const express = require('express');
const router = express.Router();
const returnController = require('../controllers/returnController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const {
  returnIdValidator,
  createReturnValidator,
  verifyReturnValidator
} = require('../validators/returnValidator');
const validate = require('../middlewares/validateMiddleware');

router.post('/', protect, createReturnValidator, validate, returnController.createReturn);
router.get('/my', protect, returnController.getMyReturns);
router.get('/', protect, restrictTo('admin'), returnController.getReturns);
router.get('/:id', protect, returnIdValidator, validate, returnController.getReturn);
router.patch(
  '/:id/verify',
  protect,
  restrictTo('admin'),
  verifyReturnValidator,
  validate,
  returnController.verifyReturn
);

module.exports = router;