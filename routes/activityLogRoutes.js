const express = require('express');
const router = express.Router();
const activityLogController = require('../controllers/activityLogController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const verifyApiKey = require('../middlewares/apiKeyMiddleware');
const {
  listActivityLogValidator,
  externalActivityValidator
} = require('../validators/activityLogValidator');
const validate = require('../middlewares/validateMiddleware');

// Khusus admin untuk memantau riwayat aktivitas internal & eksternal
router.get(
  '/activity-logs',
  protect,
  restrictTo('admin'),
  listActivityLogValidator,
  validate,
  activityLogController.getActivityLogs
);

// Callback eksternal menggunakan header x-api-key
router.post(
  '/external/activity',
  verifyApiKey,
  externalActivityValidator,
  validate,
  activityLogController.createExternalActivity
);

module.exports = router;