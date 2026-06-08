const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all tour guides (Admin/Staff only)
router.get('/', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    const guides = await db.query(`
      SELECT tg.id as guide_id, tg.languages, tg.specialty, tg.status as guide_status,
             u.id as user_id, u.full_name, u.email, u.phone
      FROM tour_guides tg
      JOIN users u ON tg.user_id = u.id
    `);
    res.json(guides);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tải danh sách hướng dẫn viên: ' + err.message });
  }
});

// Get schedule for all guides or specific guide
router.get('/schedules', authenticateToken, async (req, res) => {
  const { guideId } = req.query;
  let sql = `
    SELECT s.*, t.name as tour_name, t.duration,
           u.full_name as guide_name, u.phone as guide_phone
    FROM schedules s
    JOIN tours t ON s.tour_id = t.id
    JOIN tour_guides tg ON s.guide_id = tg.id
    JOIN users u ON tg.user_id = u.id
  `;
  const params = [];

  // If role is guide, restrict to their own schedule
  if (req.user.role === 'guide') {
    sql += ' WHERE tg.user_id = ?';
    params.push(req.user.id);
  } else if (guideId) {
    sql += ' WHERE s.guide_id = ?';
    params.push(guideId);
  }

  sql += ' ORDER BY s.start_date DESC';

  try {
    const schedules = await db.query(sql, params);
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tải lịch làm việc: ' + err.message });
  }
});

// Assign guide to tour schedule (Admin/Staff only)
router.post('/assign', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { guideId, tourId, startDate, endDate } = req.body;

  if (!guideId || !tourId || !startDate || !endDate) {
    return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin phân công' });
  }

  try {
    // 1. Check if guide exists
    const guides = await db.query('SELECT * FROM tour_guides WHERE id = ?', [guideId]);
    if (guides.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy hướng dẫn viên' });
    }

    // 2. Check for guide schedule conflict
    // Conflict exists if the requested dates overlap with an already assigned schedule
    const conflicts = await db.query(`
      SELECT * FROM schedules 
      WHERE guide_id = ? AND status = 'assigned'
      AND (
        (start_date <= ? AND end_date >= ?) -- starts before/on and ends after/on req start
        OR (start_date <= ? AND end_date >= ?) -- starts before/on and ends after/on req end
        OR (start_date >= ? AND end_date <= ?) -- entirely within requested range
      )
    `, [guideId, startDate, startDate, endDate, endDate, startDate, endDate]);

    if (conflicts.length > 0) {
      return res.status(400).json({ 
        message: 'Lịch phân công bị trùng. Hướng dẫn viên này đang bận dẫn đoàn khác trong khoảng thời gian này.' 
      });
    }

    // 3. Create schedule assignment
    const result = await db.run(`
      INSERT INTO schedules (guide_id, tour_id, start_date, end_date, status)
      VALUES (?, ?, ?, ?, 'assigned')
    `, [guideId, tourId, startDate, endDate]);

    // 4. Notify guide
    const guideUserId = guides[0].user_id;
    const tours = await db.query('SELECT name FROM tours WHERE id = ?', [tourId]);
    const tourName = tours[0] ? tours[0].name : '';
    
    await db.run(
      'INSERT INTO notifications (user_id, message, is_read) VALUES (?, ?, 0)',
      [guideUserId, `Bạn đã được phân công dẫn tour "${tourName}" từ ngày ${startDate} đến ngày ${endDate}.`]
    );

    res.status(201).json({ message: 'Phân công hướng dẫn viên thành công', scheduleId: result.insertId });

  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Update schedule status (Admin/Staff/Guide)
router.put('/schedules/:id/status', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Thiếu trạng thái lịch làm việc' });
  }

  try {
    const schedules = await db.query(`
      SELECT s.*, tg.user_id as guide_user_id 
      FROM schedules s
      JOIN tour_guides tg ON s.guide_id = tg.id
      WHERE s.id = ?
    `, [id]);

    if (schedules.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy lịch phân công' });
    }

    const schedule = schedules[0];

    // If roles is guide, make sure they only update their own schedule
    if (req.user.role === 'guide' && req.user.id !== schedule.guide_user_id) {
      return res.status(403).json({ message: 'Bạn không có quyền cập nhật lịch trình của người khác' });
    }

    await db.run('UPDATE schedules SET status = ? WHERE id = ?', [status, id]);
    res.json({ message: 'Cập nhật trạng thái lịch làm việc thành công' });

  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Admin: Create guide profile (user must already have role='guide')
router.post('/', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { userId, languages, specialty } = req.body;
  if (!userId || !languages || !specialty) {
    return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin' });
  }
  try {
    const result = await db.run(
      "INSERT INTO tour_guides (user_id, languages, specialty, status) VALUES (?, ?, ?, 'active')",
      [userId, languages, specialty]
    );
    res.status(201).json({ message: 'Tạo hồ sơ HDV thành công', guideId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi: ' + err.message });
  }
});

// Admin: Update guide info
router.put('/:id', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { id } = req.params;
  const { languages, specialty, status } = req.body;
  try {
    await db.run('UPDATE tour_guides SET languages=?, specialty=?, status=? WHERE id=?',
      [languages, specialty, status || 'active', id]);
    res.json({ message: 'Cập nhật HDV thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi: ' + err.message });
  }
});

// Admin: Delete guide
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    await db.run('DELETE FROM tour_guides WHERE id=?', [id]);
    res.json({ message: 'Xóa HDV thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi: ' + err.message });
  }
});

// Admin: Delete schedule
router.delete('/schedules/:id', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { id } = req.params;
  try {
    await db.run('DELETE FROM schedules WHERE id=?', [id]);
    res.json({ message: 'Xóa lịch phân công thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi: ' + err.message });
  }
});

module.exports = router;
