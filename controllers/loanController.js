const catchAsync = require('../utils/catchAsync');
const loanService = require('../services/loanService');

const createLoan = catchAsync(async (req, res) => {
  const loan = await loanService.createLoan(req.body, req.user);
  res.status(201).json({
    success: true,
    message: 'Pengajuan peminjaman berhasil dibuat',
    data: { loan }
  });
});

const getMyLoans = catchAsync(async (req, res) => {
  const loans = await loanService.getMyLoans(req.user);
  res.status(200).json({
    success: true,
    data: { loans }
  });
});

const getLoans = catchAsync(async (req, res) => {
  const loans = await loanService.getLoans(req.user);
  res.status(200).json({
    success: true,
    data: { loans }
  });
});

const getLoan = catchAsync(async (req, res) => {
  const loan = await loanService.getLoanById(req.params.id, req.user);
  res.status(200).json({
    success: true,
    data: { loan }
  });
});

const updateLoanStatus = catchAsync(async (req, res) => {
  const loan = await loanService.updateLoanStatus(req.params.id, req.body, req.user);
  res.status(200).json({
    success: true,
    message: `Status peminjaman berhasil diubah menjadi ${loan.status}`,
    data: { loan }
  });
});

module.exports = {
  createLoan,
  getMyLoans,
  getLoans,
  getLoan,
  updateLoanStatus
};