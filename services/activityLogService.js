const ActivityLog = require('../models/ActivityLog');
const AppError = require('../utils/appError');

const getAllActivityLogs = async ({ source, activityType, startDate, endDate, page = 1, limit = 20 }) => {
  const filter = { archived: false };

  if (source && ['internal', 'external'].includes(source)) {
    filter.source = source;
  }

  if (activityType && activityType.trim()) {
    filter.activityType = activityType.trim();
  }

  if (startDate || endDate) {
    filter.created_at = {};

    if (startDate) {
      const start = new Date(startDate);
      if (Number.isNaN(start.getTime())) {
        throw new AppError('startDate harus berupa format tanggal valid', 400);
      }
      filter.created_at.$gte = start;
    }

    if (endDate) {
      const end = new Date(endDate);
      if (Number.isNaN(end.getTime())) {
        throw new AppError('endDate harus berupa format tanggal valid', 400);
      }
      if (end.getHours() === 0 && end.getMinutes() === 0 && end.getSeconds() === 0 && end.getMilliseconds() === 0) {
        end.setHours(23, 59, 59, 999);
      }
      filter.created_at.$lte = end;
    }
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [logs, total] = await Promise.all([
    ActivityLog.find(filter)
      .populate('user', 'name email role')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNum),
    ActivityLog.countDocuments(filter)
  ]);

  return {
    logs,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum)
    }
  };
};

const createExternalActivityLog = async ({ activityType, description, userId }) => {
  const actor = userId || 'external_system';

  return ActivityLog.create({
    user: userId || null,
    activityType: activityType.trim(),
    description: description.trim(),
    source: 'external',
    created_by: actor,
    updated_by: actor
  });
};

module.exports = {
  getAllActivityLogs,
  createExternalActivityLog
};