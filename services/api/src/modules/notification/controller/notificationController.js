const {
  findEmailLogs,
  findUserNotifications,
  markNotificationRead,
  markAllUserNotificationsRead,
} = require('../service/notificationService');

// GET /api/notifications/email-logs (Admin only)
const listEmailLogs = async (req, res, next) => {
  try {
    const { userId, limit } = req.query;
    const data = await findEmailLogs({ userId, limit });
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

// GET /api/notifications/my
const getMyNotifications = async (req, res, next) => {
  try {
    const data = await findUserNotifications(req.user._id, req.query.limit);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/notifications/:id/read
const readNotification = async (req, res, next) => {
  try {
    const data = await markNotificationRead(req.params.id, req.user._id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/notifications/read-all
const readAllNotifications = async (req, res, next) => {
  try {
    await markAllUserNotificationsRead(req.user._id);
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listEmailLogs,
  getMyNotifications,
  readNotification,
  readAllNotifications,
};
