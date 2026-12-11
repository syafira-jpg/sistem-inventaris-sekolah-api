const Item = require('../models/Item');
const Category = require('../models/Category');
const ActivityLog = require('../models/ActivityLog');
const AppError = require('../utils/appError');

const ALLOWED_SORTS = ['name', '-name', 'stock', '-stock', 'created_at', '-created_at', 'createdAt', '-createdAt'];

const normalizeSort = (sortQuery) => {
  if (!sortQuery || !ALLOWED_SORTS.includes(sortQuery)) {
    return { created_at: -1 };
  }
  const map = {
    createdAt: 'created_at',
    '-createdAt': '-created_at'
  };
  return map[sortQuery] || sortQuery;
};

const getAllItems = async ({ search, category, condition, sort, page = 1, limit = 10 }) => {
  const filter = { archived: false };

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  if (category) {
    filter.category = category;
  }

  if (condition && ['good', 'minor_damage', 'major_damage'].includes(condition)) {
    filter.condition = condition;
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Item.find(filter)
      .populate('category', 'name description')
      .sort(normalizeSort(sort))
      .skip(skip)
      .limit(limitNum),
    Item.countDocuments(filter)
  ]);

  return {
    items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum)
    }
  };
};

const getItemById = async (id) => {
  const item = await Item.findOne({ _id: id, archived: false }).populate('category', 'name description');
  if (!item) {
    throw new AppError('Barang tidak ditemukan', 404);
  }
  return item;
};

const createItem = async (payload, actorId) => {
  const categoryDoc = await Category.findOne({ _id: payload.category, archived: false });
  if (!categoryDoc) {
    throw new AppError('Kategori tidak ditemukan', 404);
  }

  const item = await Item.create({
    name: payload.name.trim(),
    description: payload.description.trim(),
    stock: payload.stock,
    condition: payload.condition || 'good',
    imageUrl: payload.imageUrl || '',
    category: categoryDoc._id,
    created_by: actorId,
    updated_by: actorId
  });

  await ActivityLog.create({
    user: actorId,
    activityType: 'item_create',
    description: `Admin membuat barang baru: ${item.name} (stok: ${item.stock})`,
    source: 'internal',
    created_by: actorId,
    updated_by: actorId
  });

  return item;
};

const updateItem = async (id, payload, actorId) => {
  const item = await Item.findOne({ _id: id, archived: false });
  if (!item) {
    throw new AppError('Barang tidak ditemukan', 404);
  }

  if (payload.category) {
    const categoryDoc = await Category.findOne({ _id: payload.category, archived: false });
    if (!categoryDoc) {
      throw new AppError('Kategori tidak ditemukan', 404);
    }
    item.category = categoryDoc._id;
  }

  if (payload.name !== undefined) item.name = payload.name.trim();
  if (payload.description !== undefined) item.description = payload.description.trim();
  if (payload.stock !== undefined) {
    if (payload.stock < 0) throw new AppError('Stok tidak boleh kurang dari 0', 400);
    item.stock = payload.stock;
  }
  if (payload.condition !== undefined) item.condition = payload.condition;
  if (payload.imageUrl !== undefined) item.imageUrl = payload.imageUrl;

  item.updated_by = actorId;
  item.updated_at = new Date();
  await item.save();

  await ActivityLog.create({
    user: actorId,
    activityType: 'item_update',
    description: `Admin memperbarui barang: ${item.name}`,
    source: 'internal',
    created_by: actorId,
    updated_by: actorId
  });

  return item;
};

const deleteItem = async (id, actorId) => {
  const item = await Item.findOne({ _id: id, archived: false });
  if (!item) {
    throw new AppError('Barang tidak ditemukan', 404);
  }

  item.archived = true;
  item.updated_by = actorId;
  item.updated_at = new Date();
  await item.save();

  await ActivityLog.create({
    user: actorId,
    activityType: 'item_delete',
    description: `Admin mengarsipkan barang: ${item.name}`,
    source: 'internal',
    created_by: actorId,
    updated_by: actorId
  });

  return item;
};

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem
};