const Return = require('../models/Return');
const Loan = require('../models/Loan');
const Item = require('../models/Item');
const ActivityLog = require('../models/ActivityLog');
const AppError = require('../utils/appError');

const ALLOWED_LOAN_STATUS_FOR_RETURN = ['approved', 'borrowed', 'overdue'];

const createReturn = async ({ loanId, condition, notes }, user) => {
  const loan = await Loan.findOne({ _id: loanId, archived: false });
  if (!loan) {
    throw new AppError('Data peminjaman tidak ditemukan', 404);
  }

  if (user.role !== 'admin' && loan.user.toString() !== user._id.toString()) {
    throw new AppError('Anda tidak berhak mengajukan pengembalian untuk peminjaman ini', 403);
  }

  if (!ALLOWED_LOAN_STATUS_FOR_RETURN.includes(loan.status)) {
    throw new AppError(
      `Pengembalian hanya bisa diajukan untuk peminjaman berstatus: ${ALLOWED_LOAN_STATUS_FOR_RETURN.join(', ')}`,
      400
    );
  }

  const existingPending = await Return.findOne({
    loan: loan._id,
    status: 'pending',
    archived: false
  });
  if (existingPending) {
    throw new AppError('Sudah ada pengajuan pengembalian yang menunggu verifikasi untuk peminjaman ini', 409);
  }

  const actorId = user._id.toString();
  const returnDoc = await Return.create({
    loan: loan._id,
    returnedBy: user._id,
    returnDate: new Date(),
    condition: condition || 'good',
    status: 'pending',
    notes: notes || '',
    created_by: actorId,
    updated_by: actorId
  });

  await ActivityLog.create({
    user: user._id,
    activityType: 'return_request',
    description: `User ${user.email} mengajukan pengembalian untuk ${loan.itemSnapshot.name} (${loan.quantity}x)`,
    source: 'internal',
    created_by: actorId,
    updated_by: actorId
  });

  return returnDoc;
};

const getMyReturns = async (user) => {
  return Return.find({ returnedBy: user._id, archived: false })
    .populate({
      path: 'loan',
      select: 'itemSnapshot quantity dueDate status user'
    })
    .populate('returnedBy', 'name email role')
    .populate('verifiedBy', 'name email')
    .sort({ created_at: -1 });
};

const getReturns = async (user) => {
  const filter = { archived: false };

  if (user.role !== 'admin') {
    filter.returnedBy = user._id;
  }

  return Return.find(filter)
    .populate({
      path: 'loan',
      select: 'itemSnapshot quantity dueDate status user'
    })
    .populate('returnedBy', 'name email role')
    .populate('verifiedBy', 'name email')
    .sort({ created_at: -1 });
};

const getReturnById = async (id, user) => {
  const returnDoc = await Return.findOne({ _id: id, archived: false })
    .populate({
      path: 'loan',
      select: 'itemSnapshot quantity dueDate status user'
    })
    .populate('returnedBy', 'name email role')
    .populate('verifiedBy', 'name email');

  if (!returnDoc) {
    throw new AppError('Data pengembalian tidak ditemukan', 404);
  }

  if (user.role !== 'admin' && returnDoc.returnedBy._id.toString() !== user._id.toString()) {
    throw new AppError('Anda tidak memiliki akses ke data pengembalian ini', 403);
  }

  return returnDoc;
};

const verifyReturn = async (id, { status, notes }, adminUser) => {
  const returnDoc = await Return.findOne({ _id: id, archived: false });
  if (!returnDoc) {
    throw new AppError('Data pengembalian tidak ditemukan', 404);
  }

  if (returnDoc.status !== 'pending') {
    throw new AppError(`Pengembalian ini sudah diproses dengan status "${returnDoc.status}"`, 400);
  }

  const loan = await Loan.findOne({ _id: returnDoc.loan, archived: false });
  if (!loan) {
    throw new AppError('Data peminjaman terkait tidak ditemukan', 404);
  }

  const actorId = adminUser._id.toString();

  if (status === 'verified') {
    const item = await Item.findOne({ _id: loan.item, archived: false });
    if (item) {
      item.stock += loan.quantity;
      if (returnDoc.condition && returnDoc.condition !== 'good') {
        item.condition = returnDoc.condition;
      }
      item.updated_by = actorId;
      item.updated_at = new Date();
      await item.save();
    }

    loan.status = 'returned';
    loan.updated_by = actorId;
    loan.updated_at = new Date();
    await loan.save();
  }

  returnDoc.status = status;
  returnDoc.verifiedBy = adminUser._id;
  returnDoc.verifiedAt = new Date();
  if (notes !== undefined) {
    returnDoc.notes = notes;
  }
  returnDoc.updated_by = actorId;
  returnDoc.updated_at = new Date();
  await returnDoc.save();

  await ActivityLog.create({
    user: adminUser._id,
    activityType: `return_${status}`,
    description: `Admin memverifikasi pengembalian (${loan.itemSnapshot.name}, jumlah: ${loan.quantity}) menjadi ${status}`,
    source: 'internal',
    created_by: actorId,
    updated_by: actorId
  });

  return returnDoc;
};

module.exports = {
  createReturn,
  getMyReturns,
  getReturns,
  getReturnById,
  verifyReturn
};