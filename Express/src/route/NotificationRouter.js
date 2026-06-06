const express = require('express');
const router = express.Router();
const NotificationController = require('../controllers/NotificationController');
const jwtAuth = require('../middleware/jwtAuth');

// Bảo vệ toàn bộ route thông báo bằng xác thực JWT
router.use(jwtAuth);

router.get('/', NotificationController.getNotifications);
router.put('/read-all', NotificationController.readAllNotifications);
router.put('/:id/read', NotificationController.readNotification);

module.exports = router;
