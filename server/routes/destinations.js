const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all destinations
router.get('/', async (req, res) => {
  try {
    const destinations = await db.query('SELECT * FROM destinations ORDER BY id DESC');
    res.json(destinations);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tải danh sách điểm đến: ' + err.message });
  }
});

// Get destination details
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const destinations = await db.query('SELECT * FROM destinations WHERE id = ?', [id]);
    if (destinations.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy địa danh' });
    }
    
    // Get tours in this destination
    const tours = await db.query('SELECT * FROM tours WHERE destination_id = ? AND status = "active"', [id]);
    const dest = destinations[0];
    dest.tours = tours;

    res.json(dest);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tải thông tin điểm đến: ' + err.message });
  }
});

// Create destination (Admin / Staff)
router.post('/', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { name, description, imageUrl, location } = req.body;

  if (!name || !location) {
    return res.status(400).json({ message: 'Vui lòng nhập tên và vị trí địa danh' });
  }

  try {
    const result = await db.run(
      'INSERT INTO destinations (name, description, image_url, location) VALUES (?, ?, ?, ?)',
      [name, description || null, imageUrl || null, location]
    );
    res.status(201).json({ message: 'Tạo địa danh mới thành công', destinationId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Update destination (Admin / Staff)
router.put('/:id', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { id } = req.params;
  const { name, description, imageUrl, location } = req.body;

  if (!name || !location) {
    return res.status(400).json({ message: 'Vui lòng nhập tên và vị trí địa danh' });
  }

  try {
    const check = await db.query('SELECT * FROM destinations WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy địa danh' });
    }

    await db.run(
      'UPDATE destinations SET name = ?, description = ?, image_url = ?, location = ? WHERE id = ?',
      [name, description || null, imageUrl || null, location, id]
    );
    res.json({ message: 'Cập nhật địa danh thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Delete destination (Admin / Staff)
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { id } = req.params;
  try {
    const check = await db.query('SELECT * FROM destinations WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy địa danh' });
    }

    await db.run('DELETE FROM destinations WHERE id = ?', [id]);
    res.json({ message: 'Xóa địa danh thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

module.exports = router;
