-- Seed data for Tour Booking System

-- 1. Tour Categories
INSERT INTO tour_categories (id, name, description) VALUES
(1, 'Trong nước', 'Các chuyến du lịch khám phá vẻ đẹp Việt Nam'),
(2, 'Nước ngoài', 'Khám phá thế giới, văn hóa và lịch sử toàn cầu'),
(3, 'Nghỉ dưỡng', 'Tour thư giãn, chăm sóc sức khỏe và tận hưởng cuộc sống'),
(4, 'Khám phá & Phiêu lưu', 'Dành cho những người ưa thích leo núi, trekking và mạo hiểm');

-- 2. Destinations
INSERT INTO destinations (id, name, description, image_url, location) VALUES
(1, 'Vịnh Hạ Long', 'Kỳ quan thiên nhiên thế giới với hàng ngàn đảo đá vôi độc đáo.', 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80', 'Quảng Ninh, Việt Nam'),
(2, 'Sa Pa', 'Thành phố trong sương với ruộng bậc thang và đỉnh Phan Xi Păng hùng vĩ.', 'https://images.unsplash.com/photo-1508873535684-277a3cbcc4e8?auto=format&fit=crop&w=800&q=80', 'Lào Cai, Việt Nam'),
(3, 'Đà Nẵng - Hội An', 'Sự kết hợp giữa thành phố đáng sống nhất Việt Nam và phố cổ rêu phong.', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80', 'Đà Nẵng & Quảng Nam, Việt Nam'),
(4, 'Phú Quốc', 'Đảo ngọc thiên đường với những bãi cát trắng mịn và biển xanh ngọc bích.', 'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?auto=format&fit=crop&w=800&q=80', 'Kiên Giang, Việt Nam'),
(5, 'Tokyo', 'Thủ đô hiện đại bậc nhất thế giới hòa quyện cùng truyền thống Nhật Bản.', 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80', 'Tokyo, Nhật Bản'),
(6, 'Paris', 'Kinh đô ánh sáng đầy lãng mạn với tháp Eiffel và các công trình nghệ thuật cổ điển.', 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80', 'Paris, Pháp');

-- 3. Users (admin123, staff123, guide123, customer123)
INSERT INTO users (id, username, password, full_name, email, phone, role) VALUES
(1, 'admin', '$2a$10$vyT5ffuSdbQZCjSaZZGjr.uNMsaJQQlkfKscqtnLoDZMCjfpRt2D.', 'Nguyễn Minh Tuấn', 'admin@travel.com', '0987654321', 'admin'),
(2, 'staff', '$2a$10$JbSMvDRUA1ossnsPge6O4.f1r2QJppK4k1AjeBA1lW54aBZXz43ui', 'Trần Thị Thu Trang', 'staff@travel.com', '0912345678', 'staff'),
(3, 'guide1', '$2a$10$8.ja3Axn/eEcDH1UT1b/..Wqf5feQxYzl9xuRfDlymF3BhbT3YYGC', 'Lê Hoàng Nam', 'nam.le@travel.com', '0923456789', 'guide'),
(4, 'guide2', '$2a$10$8.ja3Axn/eEcDH1UT1b/..Wqf5feQxYzl9xuRfDlymF3BhbT3YYGC', 'Nguyễn Phương Thảo', 'thao.nguyen@travel.com', '0934567890', 'guide'),
(5, 'customer', '$2a$10$/VgMpEPuqcXiHnjmaV7C6uElpOQbXVNHZtJn21eCiQvMWnxKJTqay', 'Phạm Văn Hùng', 'hung.pham@gmail.com', '0945678901', 'customer');

-- 4. Tour Guides
INSERT INTO tour_guides (id, user_id, languages, specialty, status) VALUES
(1, 3, 'Tiếng Việt, Tiếng Anh', 'Lịch sử cổ kính, Văn hóa vùng cao', 'active'),
(2, 4, 'Tiếng Việt, Tiếng Nhật, Tiếng Anh', 'Ẩm thực địa phương, Chụp hình ngoại cảnh', 'active');

-- 5. Tours
INSERT INTO tours (id, name, description, price, image_url, duration, departure_point, category_id, destination_id, max_guests, status) VALUES
(1, 'Tour Du thuyền Vịnh Hạ Long 2 Ngày 1 Đêm', 'Trải nghiệm ngủ đêm trên du thuyền 5 sao đẳng cấp, khám phá Hang Sửng Sốt, chèo thuyền kayak tại Hang Luồn và ngắm hoàng hôn trên boong tàu.', 2490000.00, 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80', '2 ngày 1 đêm', 'Hà Nội', 3, 1, 15, 'active'),
(2, 'Khám Phá Sắc Màu Sa Pa - Chinh phục Fansipan', 'Hành trình 3 ngày 2 đêm trekking Bản Cát Cát, tham quan Thung lũng Mường Hoa, đi cáp treo chinh phục Nóc nhà Đông Dương Fansipan hùng vĩ.', 1990000.00, 'https://images.unsplash.com/photo-1508873535684-277a3cbcc4e8?auto=format&fit=crop&w=800&q=80', '3 ngày 2 đêm', 'Hà Nội', 4, 2, 20, 'active'),
(3, 'Tour Nghỉ dưỡng Đà Nẵng - Hội An cổ kính', 'Thư giãn tại các bãi biển đẹp của Đà Nẵng, vui chơi tại Bà Nà Hills và dạo bước thả đèn hoa đăng tại Phố cổ Hội An về đêm.', 3200000.00, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80', '4 ngày 3 đêm', 'TP. Hồ Chí Minh', 3, 3, 25, 'active'),
(4, 'Thiên đường Nắng vàng Phú Quốc Đảo Ngọc', 'Tour trọn gói tham quan VinWonders, Grand World, lặn ngắm san hô tại Nam Đảo và thưởng thức hải sản tại Chợ đêm Phú Quốc.', 4500000.00, 'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?auto=format&fit=crop&w=800&q=80', '3 ngày 2 đêm', 'TP. Hồ Chí Minh', 3, 4, 30, 'active'),
(5, 'Hành Trình Mùa Hoa Anh Đào Tokyo Nhật Bản', 'Tour khám phá thủ đô Tokyo mùa hoa anh đào. Tham quan đền Asakusa Sensoji, Hoàng cung Nhật Bản, mua sắm tại Ginza và ngắm núi Phú Sĩ.', 28900000.00, 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80', '5 ngày 4 đêm', 'Hà Nội', 2, 5, 12, 'active');

-- 6. Bookings
INSERT INTO bookings (id, customer_id, tour_id, start_date, adults_count, children_count, total_price, status, payment_status) VALUES
(1, 5, 1, '2026-06-15', 2, 1, 6225000.00, 'confirmed', 'paid'),
(2, 5, 2, '2026-07-10', 1, 0, 1990000.00, 'pending', 'unpaid');

-- 7. Schedules & Assignments
INSERT INTO schedules (id, guide_id, tour_id, start_date, end_date, status) VALUES
(1, 1, 1, '2026-06-15', '2026-06-16', 'assigned'),
(2, 2, 2, '2026-07-10', '2026-07-12', 'assigned');

-- 8. Notifications
INSERT INTO notifications (id, user_id, message, is_read) VALUES
(1, 5, 'Yêu cầu đặt tour Vịnh Hạ Long của bạn đã được xác nhận thành công!', 0),
(2, 1, 'Hệ thống vừa ghi nhận một đơn đặt tour mới từ khách hàng Phạm Văn Hùng.', 0);
