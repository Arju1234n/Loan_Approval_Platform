const EmailLog = require('../model/EmailLog');
const Notification = require('../model/Notification');
const AppError = require('../../../utils/AppError');

const createEmailLog = (payload) => EmailLog.create(payload);

const findEmailLogs = ({ userId, limit = 100 } = {}) => {
  const query = userId ? { userId } : {};
  return EmailLog.find(query)
    .populate('userId', 'name email')
    .populate('applicationId', 'status prediction confidence')
    .sort({ createdAt: -1 })
    .limit(Number(limit));
};

const createNotification = (payload) => Notification.create(payload);

const findUserNotifications = (userId, limit = 30) =>
  Notification.find({ userId })
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 30, 100));

const markNotificationRead = async (notificationId, userId) => {
  const notification = await Notification.findById(notificationId);
  if (!notification) {
    throw new AppError('Notification not found.', 404, 'NOT_FOUND');
  }
  if (notification.userId.toString() !== userId.toString()) {
    throw new AppError('Not authorized to modify this notification.', 403, 'FORBIDDEN');
  }
  notification.read = true;
  await notification.save();
  return notification;
};

const markAllUserNotificationsRead = (userId) =>
  Notification.updateMany({ userId, read: false }, { $set: { read: true } });

module.exports = {
  createEmailLog,
  findEmailLogs,
  createNotification,
  findUserNotifications,
  markNotificationRead,
  markAllUserNotificationsRead,
};
