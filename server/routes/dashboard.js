const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get admin dashboard statistics (Admin/Staff only)
router.get('/stats', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    // 1. Total Bookings
    const totalBookingsResult = await db.query('SELECT COUNT(*) as count FROM bookings');
    const totalBookings = totalBookingsResult[0].count;

    // 2. Total Revenue (Paid bookings)
    const revenueResult = await db.query('SELECT SUM(total_price) as sum FROM bookings WHERE payment_status = "paid"');
    const totalRevenue = revenueResult[0].sum || 0;

    // 3. Active Tours
    const activeToursResult = await db.query('SELECT COUNT(*) as count FROM tours WHERE status = "active"');
    const activeTours = activeToursResult[0].count;

    // 4. Total Guides
    const totalGuidesResult = await db.query('SELECT COUNT(*) as count FROM tour_guides');
    const totalGuides = totalGuidesResult[0].count;

    // 5. Recent Bookings (limit 5)
    const recentBookings = await db.query(`
      SELECT b.*, t.name as tour_name, u.full_name as customer_name
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      JOIN users u ON b.customer_id = u.id
      ORDER BY b.id DESC
      LIMIT 5
    `);

    // 6. Booking status breakdowns
    const statusBreakdown = await db.query(`
      SELECT status, COUNT(*) as count 
      FROM bookings 
      GROUP BY status
    `);

    res.json({
      stats: {
        totalBookings,
        totalRevenue,
        activeTours,
        totalGuides
      },
      recentBookings,
      statusBreakdown
    });

  } catch (err) {
    res.status(500).json({ message: 'Lỗi tải thống kê dashboard: ' + err.message });
  }
});

// Get advanced statistics (Admin/Staff only)
router.get('/stats/advanced', authenticateToken, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    // 1. Monthly revenue & bookings
    let monthlySql = '';
    if (db.getDbType() === 'mysql') {
      monthlySql = `
        SELECT DATE_FORMAT(created_at, '%m/%Y') as month, SUM(total_price) as revenue, COUNT(*) as bookings_count 
        FROM bookings 
        WHERE status != 'cancelled' 
        GROUP BY month 
        ORDER BY MIN(created_at) ASC 
        LIMIT 12
      `;
    } else {
      monthlySql = `
        SELECT strftime('%m/%Y', created_at) as month, SUM(total_price) as revenue, COUNT(*) as bookings_count 
        FROM bookings 
        WHERE status != 'cancelled' 
        GROUP BY month 
        ORDER BY MIN(created_at) ASC 
        LIMIT 12
      `;
    }
    const monthlyStats = await db.query(monthlySql);

    // 2. Revenue & bookings by category
    const categoryStats = await db.query(`
      SELECT tc.name as category_name, SUM(b.total_price) as revenue, COUNT(b.id) as bookings_count
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      JOIN tour_categories tc ON t.category_id = tc.id
      WHERE b.status != 'cancelled'
      GROUP BY tc.id
    `);

    // 3. Top selling tours
    const topTours = await db.query(`
      SELECT t.name as tour_name, COUNT(b.id) as bookings_count, SUM(b.total_price) as revenue
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      WHERE b.status != 'cancelled'
      GROUP BY t.id
      ORDER BY bookings_count DESC
      LIMIT 5
    `);

    // 4. Popular destinations
    const popularDestinations = await db.query(`
      SELECT d.name as destination_name, COUNT(b.id) as bookings_count, SUM(b.total_price) as revenue
      FROM bookings b
      JOIN tours t ON b.tour_id = t.id
      JOIN destinations d ON t.destination_id = d.id
      WHERE b.status != 'cancelled'
      GROUP BY d.id
      ORDER BY bookings_count DESC
      LIMIT 5
    `);

    // 5. Guide workloads
    const guideWorkloads = await db.query(`
      SELECT u.full_name as guide_name, COUNT(s.id) as assignments_count
      FROM schedules s
      JOIN tour_guides tg ON s.guide_id = tg.id
      JOIN users u ON tg.user_id = u.id
      GROUP BY tg.id
      ORDER BY assignments_count DESC
      LIMIT 5
    `);

    res.json({
      monthlyStats,
      categoryStats,
      topTours,
      popularDestinations,
      guideWorkloads
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tải thống kê nâng cao: ' + err.message });
  }
});

module.exports = router;
