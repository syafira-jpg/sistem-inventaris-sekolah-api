const catchAsync = require('../utils/catchAsync');
const activityLogService = require('../services/activityLogService');

const getActivityLogs = catchAsync(async (req, res) => {
  const result = await activityLogService.getAllActivityLogs(req.query);
  res.status(200).json({
    success: true,
    data: result.logs,
    pagination: result.pagination
  });
});

const createExternalActivity = catchAsync(async (req, res) => {
  const log = await activityLogService.createExternalActivityLog(req.body);
  res.status(201).json({
    success: true,
    message: 'Log aktivitas eksternal berhasil dicatat',
    data: { log }
  });
});

module.exports = {
  getActivityLogs,
  createExternalActivity
};