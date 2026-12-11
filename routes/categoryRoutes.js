const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const {
  categoryIdValidator,
  createCategoryValidator,
  updateCategoryValidator
} = require('../validators/categoryValidator');
const validate = require('../middlewares/validateMiddleware');

router.get('/', categoryController.getCategories);
router.get('/:id', categoryIdValidator, validate, categoryController.getCategory);

router.post(
  '/',
  protect,
  restrictTo('admin'),
  createCategoryValidator,
  validate,
  categoryController.createCategory
);

router.put(
  '/:id',
  protect,
  restrictTo('admin'),
  updateCategoryValidator,
  validate,
  categoryController.updateCategory
);

router.delete(
  '/:id',
  protect,
  restrictTo('admin'),
  categoryIdValidator,
  validate,
  categoryController.deleteCategory
);

module.exports = router;