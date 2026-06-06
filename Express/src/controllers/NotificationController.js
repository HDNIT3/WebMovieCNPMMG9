const Notification = require('../models/notification');

const NotificationController = {
  // Lấy danh sách thông báo của người dùng (Bao gồm thông báo cá nhân + thông báo chung)
  getNotifications: async (req, res) => {
    try {
      const userId = req.user.id;
      const limit = parseInt(req.query.limit) || 10;
      const page = parseInt(req.query.page) || 1;
      const skip = (page - 1) * limit;

      // Query: lấy thông báo của riêng user hoặc thông báo global (userId = null)
      const list = await Notification.find({
        $or: [
          { userId: userId },
          { userId: null }
        ]
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

      // Định dạng lại dữ liệu trả về cho client nhận biết trạng thái đã đọc
      const formattedList = list.map(noti => {
        let isRead = false;
        if (noti.userId) {
          isRead = noti.isRead;
        } else {
          isRead = noti.readBy.includes(userId);
        }
        
        return {
          _id: noti._id,
          title: noti.title,
          content: noti.content,
          type: noti.type,
          relatedId: noti.relatedId,
          onModel: noti.onModel,
          isRead: isRead,
          createdAt: noti.createdAt
        };
      });

      return res.status(200).json({
        success: true,
        message: 'Lấy danh sách thông báo thành công',
        data: formattedList
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  // Đánh dấu 1 thông báo là đã đọc
  readNotification: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const noti = await Notification.findById(id);
      if (!noti) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy thông báo' });
      }

      if (noti.userId) {
        // Thông báo cá nhân
        noti.isRead = true;
      } else {
        // Thông báo Global
        if (!noti.readBy.includes(userId)) {
          noti.readBy.push(userId);
        }
      }
      await noti.save();

      return res.status(200).json({ success: true, message: 'Đã đánh dấu đọc thông báo' });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  },

  // Đánh dấu tất cả là đã đọc
  readAllNotifications: async (req, res) => {
    try {
      const userId = req.user.id;

      // 1. Đánh dấu đọc các thông báo cá nhân
      await Notification.updateMany(
        { userId: userId, isRead: false },
        { $set: { isRead: true } }
      );

      // 2. Đánh dấu đọc các thông báo global chưa đọc
      const unreadGlobals = await Notification.find({
        userId: null,
        readBy: { $ne: userId }
      });

      for (const globalNoti of unreadGlobals) {
        globalNoti.readBy.push(userId);
        await globalNoti.save();
      }

      return res.status(200).json({ success: true, message: 'Đã đánh dấu đọc tất cả thông báo' });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
};

module.exports = NotificationController;
