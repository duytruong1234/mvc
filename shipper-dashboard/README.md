# Shipper Dashboard

Trang dashboard dành riêng cho shipper để quản lý công việc giao hàng.

## Cài đặt và chạy

### 1. Cài đặt dependencies
```bash
cd shipper-dashboard
npm install
```

### 2. Chạy ứng dụng
```bash
npm run dev
```
Ứng dụng sẽ chạy tại: http://localhost:5175

## Tính năng

### 🔐 Đăng nhập
- Shipper đăng nhập bằng email và mật khẩu đã được admin tạo
- Token JWT để duy trì phiên đăng nhập

### 📊 Dashboard chính
- Thống kê tổng quan: Đơn đã giao, đơn hôm nay, đơn chờ giao, thu nhập
- Hiển thị đơn hàng hiện tại (nếu có)
- Cập nhật trạng thái đơn hàng (Bắt đầu giao, Hoàn thành)

### 📦 Quản lý đơn hàng
- Xem tất cả đơn hàng được gán
- Lọc theo trạng thái: Được gán, Đang giao, Đã giao
- Chi tiết đơn hàng: Địa chỉ, sản phẩm, giá trị
- Cập nhật trạng thái giao hàng

### 👤 Thông tin cá nhân
- Xem và chỉnh sửa thông tin: Tên, số điện thoại, email
- Thống kê cá nhân: Số đơn đã giao, tỷ lệ thành công, đánh giá

## API Endpoints

### Authentication
- `POST /api/shipper/login` - Đăng nhập shipper

### Dashboard
- `GET /api/shipper/dashboard` - Lấy dữ liệu dashboard
- `PUT /api/shipper/profile` - Cập nhật thông tin cá nhân

### Orders
- `GET /api/shipper/orders` - Lấy danh sách đơn hàng
- `POST /api/shipper/update-status` - Cập nhật trạng thái đơn hàng

## Sử dụng

### 1. Admin tạo tài khoản shipper
- Đăng nhập admin panel: http://localhost:5174
- Vào "Shipper Management"
- Thêm shipper mới với email, mật khẩu

### 2. Shipper đăng nhập
- Truy cập: http://localhost:5175
- Đăng nhập bằng email/password do admin tạo

### 3. Quản lý đơn hàng
- Admin gán đơn hàng cho shipper
- Shipper nhận thông báo và cập nhật trạng thái
- Theo dõi tiến độ giao hàng

## Cấu trúc thư mục

```
shipper-dashboard/
├── src/
│   ├── components/
│   │   ├── Login.jsx        # Form đăng nhập
│   │   ├── Navbar.jsx       # Thanh điều hướng
│   │   └── Sidebar.jsx      # Menu bên trái
│   ├── pages/
│   │   ├── Dashboard.jsx    # Trang chính
│   │   ├── Orders.jsx       # Quản lý đơn hàng
│   │   └── Profile.jsx      # Thông tin cá nhân
│   ├── App.jsx              # Component chính
│   └── main.jsx             # Entry point
├── package.json
└── vite.config.js
```

## Technologies

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Notifications**: React Toastify
- **Backend**: Node.js + Express (existing)

## Port Configuration

- **Shipper Dashboard**: http://localhost:5175
- **Admin Panel**: http://localhost:5174  
- **Frontend Store**: http://localhost:5173
- **Backend API**: http://localhost:4000

## Lưu ý

1. Đảm bảo backend đang chạy trước khi sử dụng
2. Shipper phải được admin tạo tài khoản trước
3. Token được lưu trong localStorage
4. Hỗ trợ responsive design cho mobile