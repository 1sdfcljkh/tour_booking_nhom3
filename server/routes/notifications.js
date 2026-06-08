const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Get user notifications (Limit 15)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const notifications = await db.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 15',
      [req.user.id]
    );
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tải thông báo: ' + err.message });
  }
});

// Mark all notifications as read
router.put('/read', authenticateToken, async (req, res) => {
  try {
    await db.run(
      'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
      [req.user.id]
    );
    res.json({ message: 'Đã đánh dấu tất cả thông báo là đã đọc' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi cập nhật thông báo: ' + err.message });
  }
});

module.exports = router;
