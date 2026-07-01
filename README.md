# Movie Ticket Booking Project (Movie_Group9_CCNPMM)

Dự án Hệ thống Quản lý và Đặt vé xem phim, được phát triển với mô hình Client-Server. Hệ thống cung cấp các tính năng từ quản lý hệ thống cho Admin đến trải nghiệm đặt vé mượt mà cho khách hàng.
Link : https://ticket-movie-nhom09.duckdns.org/

## Thành viên
- Phan Ngọc Duy - Nhóm trưởng
- Huỳnh Duy Nguyên
- Huỳnh Duy Nguyễn

## 🚀 Tính năng nổi bật (Features)

### Dành cho Khách hàng (User)
- **Quản lý tài khoản:** Đăng ký, đăng nhập, xác thực bằng JWT.
- **Trang chủ & Phim:** Xem danh sách phim đang chiếu, sắp chiếu, phim phổ biến. Xem chi tiết phim, đánh giá (reviews) và các phim tương tự.
- **Đặt vé (Booking):** Chọn suất chiếu, chọn ghế, chọn dịch vụ/đồ ăn kèm (Services), áp dụng mã khuyến mãi (Promotions).
- **Lịch sử & Yêu thích:** Xem lịch sử đặt vé (Watch history), quản lý danh sách phim yêu thích.
- **Thông báo thời gian thực:** Nhận thông báo (Notifications) về vé, khuyến mãi, lịch chiếu qua Socket.io.
- **QR Code Vé:** Nhận vé định dạng QR để dễ dàng check-in tại rạp.

### Dành cho Quản trị viên (Admin)
- **Bảng điều khiển (Dashboard):** Xem thống kê doanh thu, vé bán ra, lượng người dùng, phim hot qua các biểu đồ trực quan.
- **Quản lý rạp chiếu:** Quản lý danh sách Phim, Thể loại (Genres), Suất chiếu (Showtimes).
- **Quản lý khuyến mãi & Dịch vụ:** Quản lý các mã giảm giá (Promotions), và mặt hàng như đồ ăn thức uống (Services).
- **Quét mã QR:** Quét mã QR của khách hàng để kiểm tra và đối chiếu vé tại quầy.
- **Báo cáo:** Xuất các dữ liệu báo cáo thống kê chuyên sâu ra định dạng Excel (.xlsx).

## 🛠 Công nghệ & Thư viện bên thứ 3 (Third-party Libraries)

Hệ thống được chia thành 2 phần độc lập: Frontend (React.js) và Backend (Express.js).

### 1. Frontend (Reactjs)
- **Core:** [React](https://react.dev/) (v19) cùng [Vite](https://vitejs.dev/) giúp build và phát triển ứng dụng nhanh chóng, hiệu năng cao.
- **Quản lý trạng thái (State Management):** [Redux Toolkit](https://redux-toolkit.js.org/) kết hợp `react-redux`.
- **Giao diện (UI/Styling):** [Bootstrap](https://getbootstrap.com/) (v5.3).
- **Gọi API (Networking):** [Axios](https://axios-http.com/).
- **Biểu đồ (Charts):** [Chart.js](https://www.chartjs.org/) & `react-chartjs-2` (Hỗ trợ vẽ biểu đồ thống kê sinh động cho Admin).
- **Thời gian thực (Real-time):** `socket.io-client` (Kết nối websocket để nhận thông báo).
- **QR Code:** `html5-qrcode` (Hỗ trợ Camera quét mã QR vé phim trên trình duyệt).

### 2. Backend (Express)
- **Core:** [Express.js](https://expressjs.com/) (v5.2) chạy trên Node.js (sử dụng Babel để dùng cú pháp ES6+ modules).
- **Cơ sở dữ liệu:** [MongoDB](https://www.mongodb.com/) thông qua thư viện ODM [Mongoose](https://mongoosejs.com/).
- **Bảo mật & Xác thực:**
  - `jsonwebtoken` (JWT): Tạo và xác minh token đăng nhập.
  - `bcryptjs`: Mã hóa mật khẩu người dùng một cách an toàn.
  - `cors` & `cookie-parser`: Xử lý CORS policy và cookie linh hoạt.
- **Thời gian thực (Real-time):** `socket.io` (Gửi luồng thông báo song song tới nhiều client).
- **Bộ nhớ đệm (Caching):** [Redis](https://redis.io/) (Tăng hiệu suất đáng kể cho các truy vấn dữ liệu phổ biến).
- **Tiện ích hệ thống khác:**
  - `nodemailer`: Dịch vụ gửi email tự động (Ví dụ: Gửi hóa đơn vé tàu phim).
  - `qrcode`: Khởi tạo và render mã QR cho vé.
  - `xlsx`: Hỗ trợ export các dữ liệu thống kê quản lý ra file Excel.
  - `dotenv`: Quản lý bảo mật các biến môi trường cấu hình.
  - `uuid`: Tạo chuỗi định danh duy nhất cho các resource.
