const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Create a new booking (Customer only, or Staff/Admin booking on behalf of customer)
router.post('/', authenticateToken, async (req, res) => {
  const { tourId, startDate, adultsCount, childrenCount } = req.body;
  const customerId = req.user.role === 'customer' ? req.user.id : req.body.customerId;

  if (!tourId || !startDate || !adultsCount) {
    return res.status(400).json({ message: 'Thiếu thông tin đặt tour bắt buộc' });
  }

  if (!customerId) {
    return res.status(400).json({ message: 'Vui lòng chọn khách hàng' });
  }

  try {
    // 1. Get tour details to verify and check price
    const tours = await db.query('SELECT * FROM tours WHERE id = ? AND status = "active"', [tourId]);
    if (tours.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy tour du lịch hoặc tour đã tạm ngưng' });
    }
    const tour = tours[0];

    // 2. Check occupancy limits (overbooking)
    const currentGuestsResult = await db.query(`
      SELECT SUM(adults_count + children_count) as total_guests 
      FROM bookings 
      WHERE tour_id = ? AND start_date = ? AND status IN ('pending', 'confirmed', 'completed')
    `, [tourId, startDate]);
    
    const currentGuests = currentGuestsResult[0].total_guests || 0;
    const requestedGuests = parseInt(adultsCount) + parseInt(childrenCount || 0);

    if (currentGuests + requestedGuests > tour.max_guests) {
      return res.status(400).json({ 
        message: `Đã hết chỗ. Số chỗ trống còn lại cho ngày ${startDate} là: ${tour.max_guests - currentGuests} chỗ.` 
      });
    }

    // 3. Calculate total price (children get 50% discount)
    const pricePerAdult = parseFloat(tour.price);
    const pricePerChild = pricePerAdult * 0.5;
    const totalPrice = (parseInt(adultsCount) * pricePerAdult) + (parseInt(childrenCount || 0) * pricePerChild);

    // 4. Create booking transaction
    const result = await db.run(`
      INSERT INTO bookings (customer_id, tour_id, start_date, adults_count, children_count, total_price, status, payment_status)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', 'unpaid')
    `, [customerId, tourId, startDate, adultsCount, childrenCount || 0, totalPrice]);

    const bookingId = result.insertId;

    // 5. Send notification to admin/staff and customer
    await db.run(
      'INSERT INTO notifications (user_id, message, is_read) VALUES (?, ?, 0)',
      [customerId, `Đơn đặt tour "${tour.name}" khởi hành ngày ${startDate} đã được gửi. Vui lòng chờ duyệt.`]
    );

    // Get admins/staff to notify
    const admins = await db.query("SELECT id FROM users WHERE role IN ('admin', 'staff')");
    for (const admin of admins) {
      await db.run(
        'INSERT INTO notifications (user_id, message, is_read) VALUES (?, ?, 0)',
        [admin.id, `Đơn đặt tour mới #${bookingId} của tour "${tour.name}" đang chờ duyệt.`]
      );
    }

    res.status(201).json({
      message: 'Đặt tour thành công, đơn hàng của bạn đang chờ duyệt',
      bookingId,
      totalPrice
    });

  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống đặt tour: ' + err.message });
  }
});

// Get booking history of current customer
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const bookings = await db.query(`
      SELECT b.*, t.name as tour_name, t.image_url as tour_image, t.duration, t.departure_point,
             d.name as destination_name
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      LEFT JOIN destinations d ON t.destination_id = d.id
      WHERE b.customer_id = ?
      ORDER BY b.id DESC
    `, [req.user.id]);

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Get all bookings (Admin/Staff only)
router.get('/', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    const bookings = await db.query(`
      SELECT b.*, t.name as tour_name, t.price as tour_price,
             u.full_name as customer_name, u.email as customer_email, u.phone as customer_phone
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      JOIN users u ON b.customer_id = u.id
      ORDER BY b.id DESC
    `);

    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

// Update booking status & payment status (Admin/Staff only)
router.put('/:id/status', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  const { id } = req.params;
  const { status, payment_status } = req.body;

  if (!status && !payment_status) {
    return res.status(400).json({ message: 'Vui lòng cung cấp trạng thái cần cập nhật' });
  }

  try {
    const bookings = await db.query(`
      SELECT b.*, t.name as tour_name, u.id as customer_id 
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      JOIN users u ON b.customer_id = u.id
      WHERE b.id = ?
    `, [id]);

    if (bookings.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy đơn đặt tour' });
    }

    const booking = bookings[0];

    // Build update query dynamically
    let updateFields = [];
    let params = [];
    
    if (status) {
      updateFields.push('status = ?');
      params.push(status);
    }
    
    if (payment_status) {
      updateFields.push('payment_status = ?');
      params.push(payment_status);
    }

    params.push(id);

    await db.run(`
      UPDATE bookings 
      SET ${updateFields.join(', ')} 
      WHERE id = ?
    `, params);

    // Notify customer
    let notifyMsg = `Đơn đặt tour #${id} ("${booking.tour_name}") `;
    if (status && status !== booking.status) {
      notifyMsg += `đã chuyển trạng thái thành: ${status.toUpperCase()}. `;
    }
    if (payment_status && payment_status !== booking.payment_status) {
      notifyMsg += `Thanh toán: ${payment_status.toUpperCase()}.`;
    }

    await db.run(
      'INSERT INTO notifications (user_id, message, is_read) VALUES (?, ?, 0)',
      [booking.customer_id, notifyMsg]
    );

    res.json({ message: 'Cập nhật trạng thái đơn đặt tour thành công' });

  } catch (err) {
    res.status(500).json({ message: 'Lỗi hệ thống: ' + err.message });
  }
});

module.exports = router;
