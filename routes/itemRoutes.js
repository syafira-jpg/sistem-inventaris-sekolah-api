const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const {
  itemIdValidator,
  listItemValidator,
  createItemValidator,
  updateItemValidator
} = require('../validators/itemValidator');
const validate = require('../middlewares/validateMiddleware');

router.get('/', listItemValidator, validate, itemController.getItems);
router.get('/:id', itemIdValidator, validate, itemController.getItem);

router.post(
  '/',
  protect,
  restrictTo('admin'),
  createItemValidator,
  validate,
  itemController.createItem
);

router.put(
  '/:id',
  protect,
  restrictTo('admin'),
  updateItemValidator,
  validate,
  itemController.updateItem
);

router.delete(
  '/:id',
  protect,
  restrictTo('admin'),
  itemIdValidator,
  validate,
  itemController.deleteItem
);

module.exports = router;