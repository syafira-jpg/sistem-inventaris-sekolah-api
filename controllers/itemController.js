const catchAsync = require('../utils/catchAsync');
const itemService = require('../services/itemService');

const getItems = catchAsync(async (req, res) => {
  const result = await itemService.getAllItems(req.query);
  res.status(200).json({
    success: true,
    data: result.items,
    pagination: result.pagination
  });
});

const getItem = catchAsync(async (req, res) => {
  const item = await itemService.getItemById(req.params.id);
  res.status(200).json({
    success: true,
    data: { item }
  });
});

const createItem = catchAsync(async (req, res) => {
  const item = await itemService.createItem(req.body, req.user._id.toString());
  res.status(201).json({
    success: true,
    message: 'Barang berhasil ditambahkan',
    data: { item }
  });
});

const updateItem = catchAsync(async (req, res) => {
  const item = await itemService.updateItem(req.params.id, req.body, req.user._id.toString());
  res.status(200).json({
    success: true,
    message: 'Barang berhasil diperbarui',
    data: { item }
  });
});

const deleteItem = catchAsync(async (req, res) => {
  await itemService.deleteItem(req.params.id, req.user._id.toString());
  res.status(200).json({
    success: true,
    message: 'Barang berhasil dihapus/diarsipkan'
  });
});

module.exports = {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem
};