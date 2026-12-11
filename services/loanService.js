const Loan = require('../models/Loan');
const Item = require('../models/Item');
const ActivityLog = require('../models/ActivityLog');
const AppError = require('../utils/appError');

const ALLOWED_TRANSITIONS = {
  pending: ['approved', 'rejected'],
  approved: ['borrowed'],
  borrowed: ['returned', 'overdue'],
  overdue: ['returned'],
  rejected: [],
  returned: []
};

const createLoan = async ({ itemId, quantity, dueDate, notes }, user) => {
  const parsedDueDate = new Date(dueDate);
  if (Number.isNaN(parsedDueDate.getTime()) || parsedDueDate <= new Date()) {
    throw new AppError('Tanggal jatuh tempo (dueDate) harus di masa depan', 400);
  }

  const item = await Item.findOne({ _id: itemId, archived: false }).populate('category', 'name');
  if (!item) {
    throw new AppError('Barang tidak ditemukan', 404);
  }

  if (item.stock < quantity) {
    throw new AppError(`Stok tidak mencukupi. Stok tersedia: ${item.stock}`, 400);
  }

  const actorId = user._id.toString();
  const loan = await Loan.create({
    user: user._id,
    item: item._id,
    itemSnapshot: {
      name: item.name,
      categoryName: item.category ? item.category.name : 'Tanpa Kategori'
    },
    quantity,
    dueDate: parsedDueDate,
    status: 'pending',
    notes: notes || '',
    created_by: actorId,
    updated_by: actorId
  });

  await ActivityLog.create({
    user: user._id,
    activityType: 'loan_create',
    description: `User ${user.email} mengajukan peminjaman ${quantity}x ${item.name}`,
    source: 'internal',
    created_by: actorId,
    updated_by: actorId
  });

  return loan;
};

const getMyLoans = async (user) => {
  return Loan.find({ user: user._id, archived: false })
    .populate('user', 'name email role')
    .populate('item', 'name stock condition')
    .populate('verifiedBy', 'name email')
    .sort({ created_at: -1 });
};

const getLoans = async (user) => {
  const filter = { archived: false };
  if (user.role !== 'admin') {
    filter.user = user._id;
  }

  return Loan.find(filter)
    .populate('user', 'name email role')
    .populate('item', 'name stock condition')
    .populate('verifiedBy', 'name email')
    .sort({ created_at: -1 });
};

const getLoanById = async (id, user) => {
  const loan = await Loan.findOne({ _id: id, archived: false })
    .populate('user', 'name email role')
    .populate('item', 'name stock condition')
    .populate('verifiedBy', 'name email');

  if (!loan) {
    throw new AppError('Data peminjaman tidak ditemukan', 404);
  }

  if (user.role !== 'admin' && loan.user._id.toString() !== user._id.toString()) {
    throw new AppError('Anda tidak memiliki akses ke data peminjaman ini', 403);
  }

  return loan;
};

const updateLoanStatus = async (id, { status, notes }, adminUser) => {
  const loan = await Loan.findOne({ _id: id, archived: false });
  if (!loan) {
    throw new AppError('Data peminjaman tidak ditemukan', 404);
  }

  const allowedNext = ALLOWED_TRANSITIONS[loan.status] || [];
  if (!allowedNext.includes(status)) {
    throw new AppError(
      `Transisi status tidak diizinkan dari "${loan.status}" ke "${status}"`,
      400
    );
  }

  const actorId = adminUser._id.toString();

  if (status === 'approved') {
    const item = await Item.findOne({ _id: loan.item, archived: false });
    if (!item) {
      throw new AppError('Barang terkait peminjaman tidak ditemukan', 404);
    }
    if (item.stock < loan.quantity) {
      throw new AppError(`Stok tidak mencukupi untuk menyetujui peminjaman. Stok tersedia: ${item.stock}`, 400);
    }

    item.stock -= loan.quantity;
    item.updated_by = actorId;
    item.updated_at = new Date();
    await item.save();

    loan.verifiedBy = adminUser._id;
    loan.verifiedAt = new Date();
  }

  if (status === 'rejected') {
    loan.verifiedBy = adminUser._id;
    loan.verifiedAt = new Date();
  }

  loan.status = status;
  if (notes !== undefined) {
    loan.notes = notes;
  }
  loan.updated_by = actorId;
  loan.updated_at = new Date();
  await loan.save();

  await ActivityLog.create({
    user: adminUser._id,
    activityType: `loan_${status}`,
    description: `Admin mengubah status peminjaman (${loan.itemSnapshot.name}, jumlah: ${loan.quantity}) menjadi ${status}`,
    source: 'internal',
    created_by: actorId,
    updated_by: actorId
  });

  return loan;
};

module.exports = {
  createLoan,
  getMyLoans,
  getLoans,
  getLoanById,
  updateLoanStatus
};