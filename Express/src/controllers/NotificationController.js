const Notification = require('../models/notification');
const { sendToAll, sendToAdmins } = require('../config/socket');

const ok = (res, data, message, statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

const fail = (res, message, statusCode = 400) =>
  res.status(statusCode).json({ success: false, message, data: null });

const NotificationController = {
  getNotifications: async (req, res) => {
    try {
      const userId = req.user.id;
      const limit = parseInt(req.query.limit) || 10;
      const page = parseInt(req.query.page) || 1;
      const skip = (page - 1) * limit;

      const list = await Notification.find({
        $or: [{ userId }, { userId: null }]
      })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const formattedList = list.map((noti) => ({
        _id: noti._id,
        title: noti.title,
        content: noti.content,
        type: noti.type,
        relatedId: noti.relatedId,
        onModel: noti.onModel,
        isRead: noti.userId ? noti.isRead : noti.readBy.includes(userId),
        createdAt: noti.createdAt
      }));

      return res.status(200).json({ success: true, message: 'Lấy danh sách thông báo thành công', data: formattedList });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  readNotification: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const noti = await Notification.findById(id);
      if (!noti) return res.status(404).json({ success: false, message: 'Không tìm thấy thông báo' });

      if (noti.userId) {
        noti.isRead = true;
      } else if (!noti.readBy.includes(userId)) {
        noti.readBy.push(userId);
      }
      await noti.save();

      return res.status(200).json({ success: true, message: 'Đã đánh dấu đọc thông báo' });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  readAllNotifications: async (req, res) => {
    try {
      const userId = req.user.id;
      await Notification.updateMany({ userId, isRead: false }, { $set: { isRead: true } });
      const unreadGlobals = await Notification.find({ userId: null, readBy: { $ne: userId } });
      for (const n of unreadGlobals) {
        n.readBy.push(userId);
        await n.save();
      }
      return res.status(200).json({ success: true, message: 'Đã đánh dấu đọc tất cả thông báo' });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  getAdminNotifications: async (req, res) => {
    try {
      const page = Math.max(parseInt(req.query.page) || 1, 1);
      const limit = Math.min(parseInt(req.query.limit) || 20, 100);
      const skip = (page - 1) * limit;
      const filter = { targetAudience: 'ADMIN', type: { $in: ['BOOKING', 'REVIEW'] } };

      const [items, total, unreadCount] = await Promise.all([
        Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Notification.countDocuments(filter),
        Notification.countDocuments({ ...filter, readBy: { $ne: req.user.id } })
      ]);

      return ok(res, { items, total, page, totalPages: Math.ceil(total / limit) || 1, unreadCount }, 'Lấy thông báo admin thành công!');
    } catch (err) {
      return fail(res, err.message || 'Lỗi server.', 500);
    }
  },

  markAllAdminRead: async (req, res) => {
    try {
      await Notification.updateMany(
        { targetAudience: 'ADMIN', type: { $in: ['BOOKING', 'REVIEW'] }, readBy: { $ne: req.user.id } },
        { $addToSet: { readBy: req.user.id } }
      );
      return ok(res, null, 'Đã đánh dấu tất cả đã đọc.');
    } catch (err) {
      return fail(res, err.message || 'Lỗi server.', 500);
    }
  },

  markOneRead: async (req, res) => {
    try {
      await Notification.findByIdAndUpdate(req.params.id, { $addToSet: { readBy: req.user.id } });
      return ok(res, null, 'Đã đánh dấu đã đọc.');
    } catch (err) {
      return fail(res, err.message || 'Lỗi server.', 500);
    }
  },

  getAdminBroadcasts: async (req, res) => {
    try {
      const page = Math.max(parseInt(req.query.page) || 1, 1);
      const limit = Math.min(parseInt(req.query.limit) || 15, 50);
      const skip = (page - 1) * limit;
      const filter = { type: 'BROADCAST', targetAudience: 'ALL' };

      const [items, total] = await Promise.all([
        Notification.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('sentBy', 'username firstName lastName email')
          .lean(),
        Notification.countDocuments(filter)
      ]);

      return ok(res, { items, total, page, totalPages: Math.ceil(total / limit) || 1 }, 'Lấy lịch sử broadcast thành công!');
    } catch (err) {
      return fail(res, err.message || 'Lỗi server.', 500);
    }
  },

  createBroadcast: async (req, res) => {
    try {
      const { title, content } = req.body;
      if (!title?.trim()) return fail(res, 'Tiêu đề không được trống.');
      if (!content?.trim()) return fail(res, 'Nội dung không được trống.');

      const notification = new Notification({
        title: title.trim(),
        content: content.trim(),
        type: 'BROADCAST',
        targetAudience: 'ALL',
        sentBy: req.user.id
      });
      await notification.save();
      await notification.populate('sentBy', 'username firstName lastName');

      sendToAll('notification', {
        _id: notification._id,
        title: notification.title,
        content: notification.content,
        type: 'BROADCAST',
        createdAt: notification.createdAt
      });

      return ok(res, notification, 'Đã gửi thông báo đến toàn bộ người dùng!', 201);
    } catch (err) {
      return fail(res, err.message || 'Lỗi server.', 500);
    }
  },
  
  updateBroadcast: async (req, res) => {
    try {
      const { id } = req.params;
      const { title, content } = req.body;
      if (!title?.trim()) return fail(res, 'Tiêu đề không được trống.');
      if (!content?.trim()) return fail(res, 'Nội dung không được trống.');

      const notification = await Notification.findOneAndUpdate(
        { _id: id, type: 'BROADCAST' },
        { title: title.trim(), content: content.trim(), readBy: [] },
        { new: true }
      ).populate('sentBy', 'username firstName lastName email');

      if (!notification) {
        return fail(res, 'Không tìm thấy broadcast hoặc không có quyền chỉnh sửa.', 404);
      }

      sendToAll('notification', {
        _id: notification._id,
        title: notification.title,
        content: notification.content,
        type: 'BROADCAST',
        createdAt: notification.createdAt
      });

      return ok(res, notification, 'Cập nhật broadcast thành công!');
    } catch (err) {
      return fail(res, err.message || 'Lỗi server.', 500);
    }
  },

  deleteBroadcast: async (req, res) => {
    try {
      const { id } = req.params;
      const notification = await Notification.findOneAndDelete({ _id: id, type: 'BROADCAST' });
      if (!notification) {
        return fail(res, 'Không tìm thấy broadcast để xóa.', 404);
      }
      return ok(res, null, 'Xóa broadcast thành công!');
    } catch (err) {
      return fail(res, err.message || 'Lỗi server.', 500);
    }
  },

  getUserNotifications: async (req, res) => {
    try {
      const page = Math.max(parseInt(req.query.page) || 1, 1);
      const limit = Math.min(parseInt(req.query.limit) || 15, 50);
      const skip = (page - 1) * limit;
      const filter = { type: 'BROADCAST', targetAudience: 'ALL' };

      const [items, total, unreadCount] = await Promise.all([
        Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Notification.countDocuments(filter),
        Notification.countDocuments({ ...filter, readBy: { $ne: req.user.id } })
      ]);

      return ok(res, { items, total, page, totalPages: Math.ceil(total / limit) || 1, unreadCount }, 'Lấy thông báo thành công!');
    } catch (err) {
      return fail(res, err.message || 'Lỗi server.', 500);
    }
  },

  markBroadcastRead: async (req, res) => {
    try {
      await Notification.findByIdAndUpdate(req.params.id, { $addToSet: { readBy: req.user.id } });
      return ok(res, null, 'Đã đánh dấu đã đọc.');
    } catch (err) {
      return fail(res, err.message || 'Lỗi server.', 500);
    }
  }
};

module.exports = NotificationController;
