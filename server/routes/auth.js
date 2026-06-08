const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticateToken, authorizeRoles, JWT_SECRET } = require('../middleware/auth');

// Register a new customer
router.post('/register', async (req, res) => {
  const { username, password, fullName, email, phone } = req.body;

  if (!username || !password || !fullName || !email) {
    return res.status(400).json({ message: 'Vui lòng điền đầy đủ các thông tin bắt buộc' });
  }

  try {
    // Check if user already exists
    const existingUsers = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Tên tài khoản đã tồn tại' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await db.run(
      'INSERT INTO users (username, password, full_name, email, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
      [username, hashedPassword, fullName, email, phone || null, 'customer']
    );

    res.status(201).json({ 
      message: 'Đăng ký tài khoản thành công',
      userId: result.insertId
    });

  } catch (err) {
    res.status(500).json({ message: 'Lỗi server: ' + err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Vui lòng nhập tên tài khoản và mật khẩu' });
  }

  try {
    const users = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (users.length === 0) {
      return res.status(400).json({ message: 'Tài khoản hoặc mật khẩu không chính xác' });
    }

    const user = users[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Tài khoản hoặc mật khẩu không chính xác' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, fullName: user.full_name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Đăng nhập thành công',
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
        role: user.role,
        email: user.email,
        phone: user.phone
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Lỗi server: ' + err.message });
  }
});

// Get current profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const users = await db.query(
      'SELECT id, username, full_name, email, phone, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    res.json(users[0]);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server: ' + err.message });
  }
});

// Get all users (Admin/Staff only)
router.get('/users', authenticateToken, async (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'staff') {
    return res.status(403).json({ message: 'Quyền truy cập bị từ chối' });
  }
  try {
    const users = await db.query(
      'SELECT id, username, full_name, email, phone, role, created_at FROM users ORDER BY id DESC'
    );
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server: ' + err.message });
  }
});

// Admin: Create user with any role
router.post('/users', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { username, password, fullName, email, phone, role } = req.body;
  if (!username || !password || !fullName || !email || !role) {
    return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin bắt buộc' });
  }
  try {
    const existing = await db.query('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length > 0) return res.status(400).json({ message: 'Tên tài khoản đã tồn tại' });
    const hashed = await bcrypt.hash(password, 10);
    const result = await db.run(
      'INSERT INTO users (username, password, full_name, email, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
      [username, hashed, fullName, email, phone || null, role]
    );
    res.status(201).json({ message: 'Tạo tài khoản thành công', userId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server: ' + err.message });
  }
});

// Admin: Update user
router.put('/users/:id', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { id } = req.params;
  const { fullName, email, phone, role, password } = req.body;
  try {
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      await db.run('UPDATE users SET full_name=?, email=?, phone=?, role=?, password=? WHERE id=?',
        [fullName, email, phone || null, role, hashed, id]);
    } else {
      await db.run('UPDATE users SET full_name=?, email=?, phone=?, role=? WHERE id=?',
        [fullName, email, phone || null, role, id]);
    }
    res.json({ message: 'Cập nhật tài khoản thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server: ' + err.message });
  }
});

// Admin: Delete user
router.delete('/users/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  const { id } = req.params;
  try {
    if (parseInt(id) === req.user.id) return res.status(400).json({ message: 'Không thể xóa tài khoản của chính mình' });
    await db.run('DELETE FROM users WHERE id = ?', [id]);
    res.json({ message: 'Xóa tài khoản thành công' });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server: ' + err.message });
  }
});

module.exports = router;
