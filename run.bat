@echo off
title Tour Booking Project Runner
:: Chuyển bảng mã Console sang UTF-8 để hiển thị tiếng Việt có dấu
chcp 65001 > nul

echo ==============================================================================
echo               HỆ THỐNG KHỞI ĐỘNG DỰ ÁN TOUR BOOKING SYSTEM
echo ==============================================================================
echo.

:: 1. Kiểm tra Node.js
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [LỖI] Không tìm thấy Node.js trên máy tính của bạn.
    echo Vui lòng tải và cài đặt Node.js từ https://nodejs.org trước khi tiếp tục.
    echo.
    pause
    exit /b
)

:: 2. Kiểm tra và tự động cài đặt thư viện nếu chưa có
if not exist "server\node_modules" (
    echo [THÔNG BÁO] Không tìm thấy thư mục 'node_modules' ở Server. Đang tiến hành cài đặt thư viện...
    cd server
    call npm install
    cd ..
    echo [THÀNH CÔNG] Đã cài đặt xong thư viện cho Server.
    echo.
)

if not exist "client\node_modules" (
    echo [THÔNG BÁO] Không tìm thấy thư mục 'node_modules' ở Client. Đang tiến hành cài đặt thư viện...
    cd client
    call npm install
    cd ..
    echo [THÀNH CÔNG] Đã cài đặt xong thư viện cho Client.
    echo.
)

:: 3. Khởi động Backend Server ở cổng 5000
echo [1/2] Đang khởi động Backend Server ở cổng 5000...
start "Tour Booking Server (Port 5000)" cmd /k "cd server && npm run dev"

:: 4. Khởi động Frontend Client ở cổng 3000
echo [2/2] Đang khởi động Frontend Client ở cổng 3000...
start "Tour Booking Client (Port 3000)" cmd /k "cd client && npm run dev"

echo.
echo Đang chờ các dịch vụ khởi động ổn định (3 giây)...
timeout /t 3 /nobreak > nul

:: 5. Hiển thị thông tin đường dẫn và tài khoản
cls
echo ==============================================================================
echo                 KHỞI ĐỘNG THÀNH CÔNG DỰ ÁN TOUR BOOKING SYSTEM!
echo ==============================================================================
echo.
echo  [1] ĐƯỜNG DẪN TRUY CẬP GIAO DIỆN
echo  -----------------------------------------------------------------------------
echo  - Giao diện Người dùng (User UI):  http://localhost:3000
echo  - Giao diện Quản trị (Admin UI):   http://localhost:3000/login hoặc http://localhost:3000/admin
echo.
echo  [2] THÔNG TIN TÀI KHOẢN KHỞI TẠO (SEEDED ACCOUNTS)
echo  -----------------------------------------------------------------------------
echo  - Tài khoản Admin (Quản trị viên):
echo      + Tên đăng nhập (Username): admin
echo      + Mật khẩu (Password):      admin123
echo.
echo  - Tài khoản Staff (Nhân viên):
echo      + Tên đăng nhập (Username): staff
echo      + Mật khẩu (Password):      staff123
echo.
echo  - Tài khoản Customer (Khách hàng):
echo      + Tên đăng nhập (Username): customer
echo      + Mật khẩu (Password):      customer123
echo.
echo ==============================================================================
echo.
echo Hệ thống đang tự động mở các liên kết trên trình duyệt của bạn...
start http://localhost:3000
start http://localhost:3000/login
echo.
echo [LƯU Ý] Vui lòng giữ nguyên 2 cửa sổ Command Prompt của Server và Client vừa mở.
echo Bạn có thể tắt cửa sổ chính này mà không ảnh hưởng đến dự án.
echo.
pause
