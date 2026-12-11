const catchAsync = require('../utils/catchAsync');
const returnService = require('../services/returnService');

const createReturn = catchAsync(async (req, res) => {
  const returnDoc = await returnService.createReturn(req.body, req.user);
  res.status(201).json({
    success: true,
    message: 'Pengajuan pengembalian berhasil dikirim',
    data: { return: returnDoc }
  });
});

const getMyReturns = catchAsync(async (req, res) => {
  const returns = await returnService.getMyReturns(req.user);
  res.status(200).json({
    success: true,
    data: { returns }
  });
});

const getReturns = catchAsync(async (req, res) => {
  const returns = await returnService.getReturns(req.user);
  res.status(200).json({
    success: true,
    data: { returns }
  });
});

const getReturn = catchAsync(async (req, res) => {
  const returnDoc = await returnService.getReturnById(req.params.id, req.user);
  res.status(200).json({
    success: true,
    data: { return: returnDoc }
  });
});

const verifyReturn = catchAsync(async (req, res) => {
  const returnDoc = await returnService.verifyReturn(req.params.id, req.body, req.user);
  res.status(200).json({
    success: true,
    message: `Pengembalian berhasil ditandai sebagai ${returnDoc.status}`,
    data: { return: returnDoc }
  });
});

module.exports = {
  createReturn,
  getMyReturns,
  getReturns,
  getReturn,
  verifyReturn
};