# 🎬 Movie Ticket Booking System — Nhóm 9

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-v20-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-v5-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-v19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-v8-646CFF?logo=vite&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-4.x-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-Terraform-FF9900?logo=amazonaws&logoColor=white)

**Triển khai**

Link: https://ticket-movie-nhom09.duckdns.org/

**Hệ thống Quản lý và Đặt vé xem phim trực tuyến**
Phát triển bởi nhóm sinh viên — Môn học CCNPMM

</div>

---

## 👥 Thành viên nhóm

| Họ và tên | Vai trò |
|---|---|
| Phan Ngọc Duy | Nhóm trưởng |
| Huỳnh Duy Nguyên github củ HuynhDuyNguyenITSPK| Thành viên |
| Huỳnh Duy Nguyễn | Thành viên |

---

## 📋 Mục lục

- [Tổng quan dự án](#-tổng-quan-dự-án)
- [Kiến trúc hệ thống](#-kiến-trúc-hệ-thống)
- [Tính năng chính](#-tính-năng-chính)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Yêu cầu hệ thống](#-yêu-cầu-hệ-thống)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [Hướng dẫn cài đặt & chạy (Local)](#-hướng-dẫn-cài-đặt--chạy-local)
- [Hướng dẫn chạy bằng Docker](#-hướng-dẫn-chạy-bằng-docker)
- [Triển khai lên AWS với Terraform](#-triển-khai-lên-aws-với-terraform)
- [Biến môi trường](#-biến-môi-trường)
- [Seed dữ liệu mẫu](#-seed-dữ-liệu-mẫu)
- [API Documentation](#-api-documentation)
- [Tài khoản mặc định](#-tài-khoản-mặc-định)

---

## 🎯 Tổng quan dự án

Dự án **Movie Ticket Booking** là một hệ thống đặt vé xem phim trực tuyến hoàn chỉnh, bao gồm:

- **Frontend** (React.js + Vite): Giao diện người dùng hiện đại, hỗ trợ đặt vé, quản lý tài khoản và bảng điều khiển admin.
- **Backend** (Express.js): REST API phục vụ toàn bộ nghiệp vụ hệ thống, bảo mật JWT, realtime qua Socket.io.
- **Database** (MongoDB): Lưu trữ dữ liệu người dùng, phim, suất chiếu, đặt vé.
- **Cache** (Redis): Tăng hiệu suất truy vấn dữ liệu phổ biến.
- **Hạ tầng** (Docker + AWS EC2 + Terraform): Dễ dàng triển khai lên cloud.

---

## 🏗 Kiến trúc hệ thống

```
┌──────────────────────────────────────────────────┐
│                    CLIENT                        │
│         React.js (Vite) + Redux Toolkit          │
│           Chạy tại: http://localhost:5173         │
└────────────────────┬─────────────────────────────┘
                     │ HTTP / WebSocket
                     ▼
┌──────────────────────────────────────────────────┐
│                   BACKEND                        │
│         Express.js (Node.js) + Socket.io         │
│           Chạy tại: http://localhost:3000         │
└─────────┬───────────────────────┬────────────────┘
          │                       │
          ▼                       ▼
┌─────────────────┐     ┌─────────────────────────┐
│    MongoDB      │     │          Redis           │
│  (Database)     │     │   (Cache / Session)      │
│   Port: 27017   │     │       Port: 6379         │
└─────────────────┘     └─────────────────────────┘
```

**Triển khai Production (Docker + AWS):**
```
Internet → Nginx (Port 80/443) → React SPA (Static)
                               → Express Backend (Port 3000)
                               → Redis (Port 6379)
```

---

## 🚀 Tính năng chính

### 👤 Dành cho Khách hàng (User)

| Chức năng | Mô tả |
|---|---|
| 🔐 Xác thực | Đăng ký, đăng nhập bằng Email/Mật khẩu hoặc Google OAuth2 |
| 🎞 Khám phá phim | Xem phim đang chiếu, sắp chiếu, phim phổ biến với filter đa dạng |
| ℹ️ Chi tiết phim | Xem thông tin đầy đủ, trailer, đánh giá (reviews), phim tương tự |
| 🎟 Đặt vé | Chọn suất chiếu → Chọn ghế → Chọn đồ ăn → Áp mã giảm giá → Thanh toán |
| 📱 Vé QR | Nhận vé dạng mã QR sau khi đặt thành công để check-in tại rạp |
| 🔔 Thông báo | Nhận thông báo realtime về vé, khuyến mãi qua Socket.io |
| ❤️ Yêu thích | Quản lý danh sách phim yêu thích |
| 📜 Lịch sử | Xem lại lịch sử đặt vé |
| ⭐ Đánh giá | Viết và xem đánh giá phim |
| 💎 Điểm thưởng | Tích lũy điểm từ mỗi lần đặt vé |
| 💬 Chat realtime | Chat bot hỗ trợ |

### 🛡 Dành cho Quản trị viên (Admin)

| Chức năng | Mô tả |
|---|---|
| 📊 Dashboard | Thống kê doanh thu, vé bán ra, người dùng, phim hot qua biểu đồ Chart.js |
| 🎬 Quản lý phim | CRUD danh sách phim, thể loại (Genres), phòng chiếu (Auditorium) |
| 🕐 Suất chiếu | Lên lịch và quản lý suất chiếu (Showtimes) |
| 💺 Ghế ngồi | Quản lý sơ đồ ghế và loại ghế (SeatType) |
| 🎁 Khuyến mãi | Quản lý mã giảm giá (Promotions) |
| 🍿 Dịch vụ | Quản lý mặt hàng đồ ăn, thức uống (Services) |
| 📷 Quét QR | Quét mã QR vé của khách hàng để check-in tại quầy |
| 📈 Báo cáo | Xuất dữ liệu thống kê ra file Excel (.xlsx) |
| 👤 Quản lý user | Xem và quản lý tài khoản người dùng |

### 🏢 Dành cho Nhân viên (Staff)

| Chức năng | Mô tả |
|---|---|
| 📷 Quét vé QR | Kiểm tra và xác nhận vé tại cổng/quầy |

---

## 🛠 Công nghệ sử dụng

### Frontend (`Reactjs/`)

| Thư viện | Phiên bản | Mô tả |
|---|---|---|
| React | ^19 | UI framework cốt lõi |
| Vite | ^8 | Build tool và dev server |
| Redux Toolkit | ^2 | Quản lý state toàn cục |
| Axios | ^1 | HTTP client gọi API |
| Bootstrap | ^5.3 | CSS framework |
| Chart.js + react-chartjs-2 | ^4 / ^5 | Biểu đồ thống kê cho Admin |
| socket.io-client | ^4 | Kết nối WebSocket realtime |
| html5-qrcode | ^2 | Quét mã QR qua camera trình duyệt |

### Backend (`Express/`)

| Thư viện | Phiên bản | Mô tả |
|---|---|---|
| Express.js | ^5 | Web framework |
| Mongoose | ^8 | ODM kết nối MongoDB |
| jsonwebtoken | ^9 | Tạo và xác minh JWT |
| bcryptjs | ^3 | Mã hóa mật khẩu |
| socket.io | ^4 | WebSocket server |
| redis | ^4 | Client kết nối Redis cache |
| nodemailer | ^8 | Gửi email tự động |
| qrcode | ^1 | Tạo mã QR vé phim |
| xlsx | ^0.18 | Export file Excel |
| google-auth-library | ^10 | Xác thực Google OAuth2 |
| uuid | ^14 | Tạo ID duy nhất |
| Babel | ^7 | Transpile ES6+ modules |

### Hạ tầng

| Công nghệ | Mô tả |
|---|---|
| Docker + Docker Compose | Đóng gói và chạy toàn bộ dịch vụ |
| Nginx | Reverse proxy & phục vụ React SPA (production) |
| AWS EC2 | Máy chủ cloud (ap-southeast-1, t3.small) |
| Terraform | IaC — tự động hóa tạo hạ tầng AWS |

---

## 💻 Yêu cầu hệ thống

### Chạy Local (Development)

| Phần mềm | Phiên bản tối thiểu |
|---|---|
| Node.js | >= 20.x |
| npm | >= 10.x |
| MongoDB | >= 7.x (local hoặc Atlas) |
| Redis | >= 7.x (local hoặc cloud) |

### Chạy bằng Docker

| Phần mềm | Phiên bản tối thiểu |
|---|---|
| Docker | >= 24.x |
| Docker Compose | >= 2.x |

### Triển khai AWS

| Phần mềm | Phiên bản tối thiểu |
|---|---|
| Terraform | >= 1.5 |
| AWS CLI | >= 2.x (đã cấu hình credentials) |

---

## 📁 Cấu trúc thư mục

```
Movie_Group9_CCNPMM/
├── Express/                        # Backend — Express.js
│   ├── src/
│   │   ├── config/                 # Cấu hình DB, Redis, Socket, ViewEngine
│   │   ├── controllers/            # Xử lý logic nghiệp vụ
│   │   ├── dtos/                   # Data Transfer Objects
│   │   ├── enums/                  # Hằng số enum
│   │   ├── middleware/             # Auth middleware, error handler...
│   │   ├── models/                 # Mongoose Schema/Models
│   │   ├── route/                  # Định nghĩa API routes
│   │   │   ├── AppRouter.js        # Router gốc (mount tất cả routes)
│   │   │   ├── AuthRouter.js       # /api/auth/*
│   │   │   ├── MovieRouter.js      # /api/movies/*
│   │   │   ├── BookingRouter.js    # /api/bookings/*
│   │   │   ├── ShowtimeRouter.js   # /api/showtimes/*
│   │   │   ├── PaymentRouter.js    # /api/payment/*
│   │   │   ├── UserRouter.js       # /api/users/*
│   │   │   ├── PromotionRouter.js  # /api/promotions/*
│   │   │   ├── ServiceRouter.js    # /api/services/*
│   │   │   ├── StatisticsRouter.js # /api/statistics/*
│   │   │   └── ...                 # Các router khác
│   │   ├── services/               # Business logic / service layer
│   │   ├── strategies/             # Passport / OAuth strategies
│   │   ├── utils/                  # Hàm tiện ích
│   │   └── server.js               # Entry point — khởi động server
│   ├── seed_users.js               # Script tạo tài khoản mặc định
│   ├── seed_showtimes.js           # Script tạo dữ liệu suất chiếu mẫu
│   ├── .env.example                # Mẫu biến môi trường backend
│   ├── .babelrc                    # Cấu hình Babel
│   ├── package.json
│   └── Nhom09movie.postman_collection.json  # Bộ test Postman
│
├── Reactjs/                        # Frontend — React.js + Vite
│   ├── src/
│   │   ├── assets/                 # Hình ảnh, icon tĩnh
│   │   ├── components/             # Các component dùng chung
│   │   ├── data/                   # Dữ liệu tĩnh
│   │   ├── hooks/                  # Custom React Hooks
│   │   ├── pages/                  # Các trang (User, Admin, Auth...)
│   │   ├── services/               # Gọi API axios
│   │   ├── store/                  # Redux store & slices
│   │   ├── util/                   # Hàm tiện ích
│   │   ├── App.jsx                 # Root component & routing
│   │   └── main.jsx                # Entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example                # Mẫu biến môi trường frontend
│   └── package.json
│
├── docker/                         # Cấu hình Docker
│   ├── docker-compose.yml          # Orchestration: redis + backend + frontend
│   ├── backend.Dockerfile          # Dockerfile cho Express backend
│   ├── frontend.Dockerfile         # Dockerfile cho React (multi-stage + Nginx)
│   └── nginx.conf                  # Cấu hình Nginx (SPA routing + proxy)
│
├── terraform/                      # Infrastructure as Code (AWS)
│   ├── provider.tf                 # AWS provider (ap-southeast-1)
│   ├── ec2.tf                      # EC2 instance t3.small
│   ├── security.tf                 # Security groups (ports 22, 80, 443, 3000)
│   ├── variables.tf                # Biến Terraform
│   ├── outputs.tf                  # Outputs (IP public...)
│   └── terraform.tfvars            # Giá trị biến (không commit lên git)
│
└── README.md
```

---

## 🖥 Hướng dẫn cài đặt & chạy (Local)

### Bước 1: Clone repository

```bash
git clone <repository-url>
cd Movie_Group9_CCNPMM
```

### Bước 2: Cài đặt và khởi động Backend

```bash
# Di chuyển vào thư mục backend
cd Express

# Sao chép file cấu hình môi trường
copy .env.example .env         # Windows
# cp .env.example .env         # Linux / macOS

# Chỉnh sửa .env với thông tin thực tế (xem phần Biến môi trường bên dưới)
notepad .env

# Cài đặt dependencies
npm install

# Chạy server ở chế độ development (nodemon + babel-node)
npm start
```

> ✅ Backend sẽ chạy tại: **http://localhost:3000**

### Bước 3: Cài đặt và khởi động Frontend

Mở terminal mới:

```bash
# Di chuyển vào thư mục frontend
cd Reactjs

# Sao chép file cấu hình môi trường
copy .env.example .env         # Windows
# cp .env.example .env         # Linux / macOS

# Chỉnh sửa .env (xem phần Biến môi trường bên dưới)
notepad .env

# Cài đặt dependencies
npm install

# Chạy dev server
npm run dev
```

> ✅ Frontend sẽ chạy tại: **http://localhost:5173**

### Bước 4: Seed dữ liệu mặc định (tùy chọn)

```bash
# Tạo tài khoản Admin và Staff mặc định
cd Express
node seed_users.js

# Tạo dữ liệu suất chiếu mẫu
node seed_showtimes.js
```

---

## 🐳 Hướng dẫn chạy bằng Docker

> **Lưu ý**: Cách này tự động khởi động Redis, Backend, và Frontend chỉ với một lệnh duy nhất.

### Bước 1: Chuẩn bị file môi trường cho Backend

```bash
cd Express
copy .env.example .env   # Windows
# cp .env.example .env   # Linux / macOS
# Điền đầy đủ các biến trong .env
```

### Bước 2: Build và khởi động tất cả services

```bash
# Chạy từ thư mục gốc của project
cd ..

# Build images và khởi động containers (chạy nền)
docker compose -f docker/docker-compose.yml up --build -d
```

### Bước 3: Kiểm tra trạng thái

```bash
# Xem các container đang chạy
docker compose -f docker/docker-compose.yml ps

# Xem logs realtime của backend
docker compose -f docker/docker-compose.yml logs -f backend

# Xem logs realtime của frontend
docker compose -f docker/docker-compose.yml logs -f frontend
```

### Services sau khi khởi động:

| Service | URL | Mô tả |
|---|---|---|
| Frontend (Nginx) | http://localhost | Giao diện React |
| Backend API | http://localhost:3000 | Express REST API |
| Redis | localhost:6379 | Cache (nội bộ) |

### Dừng tất cả services:

```bash
# Dừng và xóa containers
docker compose -f docker/docker-compose.yml down

# Dừng, xóa containers và xóa volumes
docker compose -f docker/docker-compose.yml down -v
```

---

## ☁️ Triển khai lên AWS với Terraform

> **Yêu cầu**: Đã cài Terraform >= 1.5 và AWS CLI đã cấu hình credentials (`aws configure`).

### Bước 1: Chuẩn bị SSH Key Pair

```bash
cd terraform

# Tạo SSH key pair (nếu chưa có)
ssh-keygen -t rsa -b 4096 -f movie-key
# Nhấn Enter để bỏ qua passphrase
```

### Bước 2: Cấu hình biến Terraform

Tạo hoặc chỉnh sửa file `terraform/terraform.tfvars`:

```hcl
key_name      = "movie-key"
instance_type = "t3.small"
aws_region    = "ap-southeast-1"
```

### Bước 3: Khởi tạo và triển khai hạ tầng

```bash
# Khởi tạo Terraform providers
terraform init

# Xem kế hoạch triển khai (không thay đổi gì)
terraform plan

# Áp dụng — tạo EC2 instance trên AWS
terraform apply
# Nhập "yes" khi được yêu cầu xác nhận
```

### Bước 4: Kết nối SSH và deploy ứng dụng

```bash
# Lấy IP public của instance từ output Terraform
terraform output

# SSH vào server (Ubuntu)
ssh -i movie-key ubuntu@<PUBLIC_IP>

# ---- Trên server EC2 ----
# Clone repository
git clone <repository-url>
cd Movie_Group9_CCNPMM

# Cấu hình môi trường backend
cd Express && cp .env.example .env && nano .env
cd ..

# Build và chạy ứng dụng
docker compose -f docker/docker-compose.yml up --build -d
```

### Hủy hạ tầng (tiết kiệm chi phí khi không dùng):

```bash
cd terraform
terraform destroy
# Nhập "yes" để xác nhận
```

---

## 🔧 Biến môi trường

### Backend (`Express/.env`)

```env
# === JWT Secrets (khóa bí mật, đặt chuỗi ngẫu nhiên dài) ===
ACCESS_TOKEN_SECRET=your_super_secret_access_key_here
REFRESH_TOKEN_SECRET=your_super_secret_refresh_key_here

# === Server ===
PORT=3000
NODE_ENV=development

# === MongoDB ===
# Chạy local:   mongodb://localhost:27017/movie_db
# MongoDB Atlas: mongodb+srv://<user>:<password>@cluster.mongodb.net/movie_db
MONGO_URI=mongodb://localhost:27017/movie_db

# === Redis ===
# Chạy local:   redis://localhost:6379
# Chạy Docker:  redis://redis:6379 (tự động set bởi docker-compose)
REDISURL=redis://localhost:6379

# === Email (Nodemailer — dùng Gmail App Password) ===
EMAIL_USER=youremail@gmail.com
EMAIL_PASS=your_gmail_app_password_16_chars

# === CORS — URL chính xác của Frontend ===
FRONTEND_URL=http://localhost:5173

# === Google OAuth2 ===
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

> 💡 **Lấy Gmail App Password**: Google Account → Security → 2-Step Verification → App passwords → Tạo mới

### Frontend (`Reactjs/.env`)

```env
# URL backend để Vite dev server proxy API requests
VITE_API_PROXY_TARGET=http://localhost:3000

# Google OAuth2 Client ID (giống với backend)
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

---

## 🌱 Seed dữ liệu mẫu

### Tạo tài khoản Admin & Staff

Script `Express/seed_users.js` tạo 2 tài khoản hệ thống:

```bash
cd Express
node seed_users.js
```

Output mong đợi:
```
Connected to MongoDB
Admin user created/updated: admin@gmail.com
Staff user created/updated: staff@gmail.com
```

### Tạo suất chiếu mẫu

```bash
cd Express
node seed_showtimes.js
```

---

## 📮 API Documentation

Bộ test API đầy đủ nằm tại:
- `Express/Nhom09movie.postman_collection.json` — Toàn bộ API endpoints
- `Express/Payment.postman_collection.json` — API thanh toán riêng

**Import vào Postman:**
1. Mở Postman → **Import**
2. Chọn file `.postman_collection.json`
3. Tạo Environment và thiết lập biến `base_url = http://localhost:3000`

### Danh sách API chính

| Nhóm | Base Path | Mô tả |
|---|---|---|
| Auth | `/api/auth` | Đăng ký, đăng nhập, refresh token, Google OAuth |
| Users | `/api/users` | Thông tin và quản lý người dùng |
| Movies | `/api/movies` | CRUD phim, tìm kiếm, lọc theo thể loại |
| Genres | `/api/genres` | Quản lý thể loại phim |
| Showtimes | `/api/showtimes` | Quản lý suất chiếu |
| Seats | `/api/seats` | Sơ đồ và trạng thái ghế ngồi |
| SeatTypes | `/api/seat-types` | Loại ghế (thường, VIP, couple...) |
| Auditoriums | `/api/auditoriums` | Quản lý phòng chiếu |
| Bookings | `/api/bookings` | Đặt vé và lịch sử đặt vé |
| Payment | `/api/payment` | Xử lý thanh toán |
| Promotions | `/api/promotions` | Mã khuyến mãi, giảm giá |
| Services | `/api/services` | Đồ ăn, thức uống đi kèm |
| Reviews | `/api/reviews` | Đánh giá và nhận xét phim |
| Favorites | `/api/favorites` | Phim yêu thích |
| Notifications | `/api/notifications` | Thông báo người dùng |
| Points | `/api/points` | Hệ thống tích điểm thưởng |
| Statistics | `/api/statistics` | Thống kê doanh thu (Admin) |
| Chatbot | `/api/chatbot` | Chatbot hỗ trợ tư vấn phim |

---

## 🔑 Tài khoản mặc định

> Sau khi chạy `node seed_users.js`:

| Vai trò | Email | Mật khẩu |
|---|---|---|
| **Admin** | `admin@gmail.com` | `123456` |
| **Staff** | `staff@gmail.com` | `123456` |

> ⚠️ **Bảo mật**: Thay đổi mật khẩu mặc định trước khi triển khai lên môi trường Production!

---

## 🌐 Socket.io — Sự kiện Realtime

Backend phát (emit) các sự kiện Socket.io tới client:

| Event | Chiều | Mô tả |
|---|---|---|
| `notification` | Server → Client | Thông báo mới tới user |
| `booking_confirmed` | Server → Client | Xác nhận đặt vé thành công |
| `seat_locked` | Server → Client | Ghế đang được người khác chọn |
| `seat_released` | Server → Client | Ghế vừa được giải phóng |

---

## ❓ Xử lý sự cố thường gặp

### Backend không kết nối được MongoDB

```bash
# Kiểm tra MongoDB đang chạy
mongosh --eval "db.adminCommand('ping')"

# Đảm bảo MONGO_URI trong .env đúng định dạng
# Local:  mongodb://localhost:27017/movie_db
# Atlas:  mongodb+srv://user:pass@cluster.mongodb.net/db
```

### Redis connection refused

```bash
# Khởi động Redis server local
redis-server

# Kiểm tra kết nối
redis-cli ping
# Kết quả mong đợi: PONG
```

### Frontend báo lỗi CORS khi gọi API

- Kiểm tra `FRONTEND_URL` trong `Express/.env` khớp chính xác với URL frontend
- Ví dụ nếu frontend chạy tại `http://localhost:5173` thì `FRONTEND_URL=http://localhost:5173`
- Kiểm tra `VITE_API_PROXY_TARGET` trong `Reactjs/.env` trỏ đúng backend

### Lỗi Babel khi chạy `npm start` (backend)

```bash
cd Express
# Đảm bảo đã cài devDependencies
npm install
# Kiểm tra file .babelrc tồn tại
cat .babelrc
```

### Docker build thất bại

```bash
# Dọn dẹp cache Docker và build lại từ đầu
docker compose -f docker/docker-compose.yml down
docker system prune -f
docker compose -f docker/docker-compose.yml up --build -d
```

### Port đã bị sử dụng

```bash
# Windows — kiểm tra process dùng port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/macOS
lsof -ti:3000 | xargs kill -9
```

---

## 📝 Ghi chú kỹ thuật

- Backend sử dụng **Babel** để transpile cú pháp ES6+ (import/export) sang CommonJS cho Node.js.
- `npm start` dùng `nodemon --exec babel-node` để hot-reload khi thay đổi code.
- **Redis** cache các API phổ biến (danh sách phim, suất chiếu) để giảm tải MongoDB.
- **QR Code vé** được server tạo ra sau khi thanh toán thành công, gửi qua email và lưu vào database.
- **Export Excel** dùng thư viện `xlsx`, file báo cáo được stream trực tiếp về client (Admin).
- **Google OAuth2** yêu cầu cùng `GOOGLE_CLIENT_ID` trên cả Frontend và Backend.

---

<div align="center">

**🎬 Movie Ticket Booking System — Nhóm 9 — CCNPMM**

Made with ❤️ by **Phan Ngọc Duy** · **Huỳnh Duy Nguyên** · **Huỳnh Duy Nguyễn**

</div>
