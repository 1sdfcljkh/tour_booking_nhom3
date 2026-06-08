const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all tour categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await db.query('SELECT * FROM tour_categories');
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi lấy danh mục: ' + err.message });
  }
});

// Get all tours with optional filters
router.get('/', async (req, res) => {
  const { category, destination, search, minPrice, maxPrice, all } = req.query;
  let sql = `
    SELECT t.*, tc.name as category_name, d.name as destination_name 
    FROM tours t
    LEFT JOIN tour_categories tc ON t.category_id = tc.id
    LEFT JOIN destinations d ON t.destination_id = d.id
    WHERE 1=1
  `;
  if (all !== 'true') {
    sql += " AND t.status = 'active'";
  }
  const params = [];

  if (category) {
    sql += ' AND t.category_id = ?';
    params.push(category);
  }

  if (destination) {
    sql += ' AND t.destination_id = ?';
    params.push(destination);
  }

  if (minPrice) {
    sql += ' AND t.price >= ?';
    params.push(minPrice);
  }

  if (maxPrice) {
    sql += ' AND t.price <= ?';
    params.push(maxPrice);
  }

  if (search) {
    sql += ' AND (t.name LIKE ? OR t.description LIKE ? OR d.name LIKE ?)';
    const searchParam = `%${search}%`;
    params.push(searchParam, searchParam, searchParam);
  }

  sql += ' ORDER BY t.id DESC';

  try {
    const tours = await db.query(sql, params);
    res.json(tours);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi tải danh sách tour: ' + err.message });
  }
});

// Get detailed tour by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const tours = await db.query(`
      SELECT t.*, tc.name as category_name, d.name as destination_name, d.location as destination_location
      FROM tours t
      LEFT JOIN tour_categories tc ON t.category_id = tc.id
      LEFT JOIN destinations d ON t.destination_id = d.id
      WHERE t.id = ?
    `, [id]);

    if (tours.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy tour du lịch' });
    }

    const tour = tours[0];

    // Fetch guides assigned to this tour
    const schedules = await db.query(`
      SELECT s.*, u.full_name as guide_name, u.email as guide_email, u.phone as guide_phone, tg.languages as guide_languages
      FROM schedules s
      JOIN tour_guides tg ON s.guide_id = tg.id
      JOIN users u ON tg.user_id = u.id
      WHERE s.tour_id = ? AND s.status = 'assigned'
    `, [id]);

    tour.assigned_schedules = schedules;

    res.json(tour);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi tải thông tin chi tiết: ' + err.message });
  }
});

// Create new tour (Admin / Staff)
router.post('/', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { name, description, price, imageUrl, duration, departurePoint, categoryId, destinationId, maxGuests } = req.body;

  if (!name || !price || !duration || !departurePoint) {
    return res.status(400).json({ message: 'Vui lòng cung cấp các trường thông tin bắt buộc' });
  }

  try {
    const result = await db.run(`
      INSERT INTO tours (name, description, price, image_url, duration, departure_point, category_id, destination_id, max_guests, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
    `, [
      name, 
      description || null, 
      price, 
      imageUrl || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80', 
      duration, 
      departurePoint, 
      categoryId || null, 
      destinationId || null, 
      maxGuests || 20
    ]);

    res.status(201).json({ message: 'Tạo tour du lịch mới thành công', tourId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Update tour (Admin / Staff)
router.put('/:id', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { id } = req.params;
  const { name, description, price, imageUrl, duration, departurePoint, categoryId, destinationId, maxGuests, status } = req.body;

  if (!name || !price || !duration || !departurePoint) {
    return res.status(400).json({ message: 'Vui lòng cung cấp các trường thông tin bắt buộc' });
  }

  try {
    const check = await db.query('SELECT * FROM tours WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy tour du lịch' });
    }

    await db.run(`
      UPDATE tours 
      SET name = ?, description = ?, price = ?, image_url = ?, duration = ?, departure_point = ?, 
          category_id = ?, destination_id = ?, max_guests = ?, status = ?
      WHERE id = ?
    `, [
      name, 
      description || null, 
      price, 
      imageUrl || null, 
      duration, 
      departurePoint, 
      categoryId || null, 
      destinationId || null, 
      maxGuests || 20,
      status || 'active',
      id
    ]);

    res.json({ message: 'Cập nhật thông tin tour thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Delete/Deactivate tour (Admin / Staff)
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { id } = req.params;
  try {
    const check = await db.query('SELECT * FROM tours WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy tour du lịch' });
    }

    // Soft delete by updating status to 'inactive'
    await db.run("UPDATE tours SET status = 'inactive' WHERE id = ?", [id]);

    res.json({ message: 'Xóa tour du lịch thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Create new category (Admin / Staff)
router.post('/categories', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: 'Vui lòng cung cấp tên danh mục' });
  try {
    const result = await db.run(
      'INSERT INTO tour_categories (name, description) VALUES (?, ?)',
      [name, description || null]
    );
    res.status(201).json({ message: 'Tạo danh mục mới thành công', categoryId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Update category (Admin / Staff)
router.put('/categories/:id', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: 'Vui lòng cung cấp tên danh mục' });
  try {
    const check = await db.query('SELECT * FROM tour_categories WHERE id = ?', [id]);
    if (check.length === 0) return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    await db.run('UPDATE tour_categories SET name = ?, description = ? WHERE id = ?', [name, description || null, id]);
    res.json({ message: 'Cập nhật danh mục thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Delete category (Admin / Staff)
router.delete('/categories/:id', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { id } = req.params;
  try {
    const check = await db.query('SELECT * FROM tour_categories WHERE id = ?', [id]);
    if (check.length === 0) return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    await db.run('UPDATE tours SET category_id = NULL WHERE category_id = ?', [id]);
    await db.run('DELETE FROM tour_categories WHERE id = ?', [id]);
    res.json({ message: 'Xóa danh mục thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

module.exports = router;
