PHẦN 2: TÀI LIỆU VÀ VIDEO HỌC TẬP (TRAINING RESOURCES)
Để xây dựng được công cụ CLI kiểu ag-test và hiểu sâu về cách test đa tầng, bạn cần nắm vững các công cụ Automation, API Testing và Database Testing. Dưới đây là các tài liệu thiết yếu:

1. Lớp View (UI/UX Automation Testing)
Kiểm thử giao diện không chỉ là click chuột, mà là tương tác với DOM và bắt các sự kiện (events).

Văn bản (Docs):

Playwright Documentation: Đọc kỹ phần Locators, Assertions và Network Interception (để bắt lỗi console/network).

Selenium Webdriver Docs: Nền tảng kinh điển về tự động hóa trình duyệt.

Video học tập (YouTube):

Naveen AutomationLabs: Playwright with JavaScript/TypeScript Tutorial - Cực kỳ chi tiết về cách dựng framework test từ số 0.

FreeCodeCamp: Automated Software Testing with Playwright - Crash course dành cho người mới.

2. Lớp Controller (API, Logic & Server-side)
Kiểm tra luồng xử lý dữ liệu giữa Client và Server, đặc biệt trong kiến trúc MVC (như việc Controller nhận Request, gọi Model và trả về View/JSON).

Văn bản (Docs):

Postman Learning Center - API Testing: Cách viết script test API.

REST Assured (Dành cho Java): Bộ thư viện xuất sắc nhất để test REST API nếu backend viết bằng Java.

Video học tập (YouTube):

Amigoscode: Software Testing Tutorial (Java) - Hiểu tư duy test Unit và Integration logic cho Controller.

Valentin Despa: Postman API Testing Tutorial - Khóa học đỉnh cao để giả lập các request gửi lên Controller.

3. Lớp Database (Data Integrity & JDBC/SQL)
Đảm bảo tính toàn vẹn của dữ liệu sau khi Controller xử lý xong.

Văn bản (Docs):

OWASP - Testing for SQL Injection: Hiểu cách hacker chèn mã độc để viết test case chặn đứng nó.

Flyway Database Migrations: Khái niệm về quản lý version database (cần thiết khi chạy Teardown script/dọn dẹp DB sau khi test).

Video học tập (YouTube):

Defog Tech: JDBC Tutorial - Kiến thức lõi về cách kết nối và query DB để kiểm tra dữ liệu ngầm.

Techie Coder: Tìm kiếm các chuỗi video về "Spring Boot Integration Testing with Testcontainers" (Testcontainers tạo ra một database thật trong Docker để chạy test 100% chính xác thay vì mock DB).

4. Tư Duy Hệ Thống (General Architecture)
Bài viết: The Practical Test Pyramid by Martin Fowler. Đây là "kinh thánh" về chiến lược kiểm thử đa tầng, giải thích tại sao cần tách biệt View, Logic và Data khi test.