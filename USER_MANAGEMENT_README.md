# User Management System - Hệ thống Quản lý User

## Mô tả
Hệ thống quản lý user cho trang admin của website thương mại điện tử bán thiết bị bảo hộ lao động.

## Tính năng đã implement

### 1. Backend API
- **GET** `/api/user/admin/accounts` - Lấy danh sách users với phân trang và filter
- **GET** `/api/user/admin/accounts/:accountId` - Lấy thông tin chi tiết một user
- **POST** `/api/user/admin/accounts` - Tạo user mới
- **PUT** `/api/user/admin/accounts/:accountId` - Cập nhật thông tin user
- **DELETE** `/api/user/admin/accounts/:accountId` - Xóa user
- **PATCH** `/api/user/admin/accounts/:accountId/status` - Thay đổi trạng thái user

### 2. User Model cập nhật
```javascript
{
    name: String,
    email: String (unique),
    password: String (hashed),
    phone: String,
    address: String,
    avatar: String,
    cartData: Object,
    role: ['customer', 'admin', 'shipper'], // default: 'customer'
    status: ['active', 'inactive', 'blocked'], // default: 'active'
    lastLogin: Date,
    isEmailVerified: Boolean,
    createdAt: Date,
    updatedAt: Date
}
```

### 3. Frontend Component
- **UserManagement.jsx** - Component quản lý user với đầy đủ tính năng:
  - Danh sách user với pagination
  - Tìm kiếm theo tên, email, phone
  - Filter theo status và role
  - Form thêm/sửa user
  - Xóa user (với xác nhận)
  - Block/Unblock user
  - Responsive design với Tailwind CSS

## Hướng dẫn sử dụng

### 1. Khởi động hệ thống
```bash
# Backend
cd backend
npm install
npm start

# Admin Frontend
cd admin
npm install
npm run dev
```

### 2. Truy cập User Management
1. Đăng nhập vào admin panel
2. Click "User Management" trên sidebar
3. Sử dụng các tính năng:
   - **Add New User**: Tạo user mới
   - **Search**: Tìm kiếm user
   - **Filter**: Lọc theo status/role
   - **Edit**: Sửa thông tin user
   - **Block/Activate**: Thay đổi trạng thái
   - **Delete**: Xóa user (không thể xóa admin)

### 3. Phân quyền
- Chỉ admin mới có thể truy cập các API quản lý user
- Không thể xóa hoặc block user có role 'admin'
- Middleware `adminAuth` bảo vệ các routes admin

## API Examples

### Lấy danh sách users
```javascript
GET /api/user/admin/accounts?page=1&limit=10&search=john&status=active&role=customer

Response:
{
    "success": true,
    "users": [...],
    "pagination": {
        "currentPage": 1,
        "totalPages": 5,
        "totalUsers": 50,
        "hasNext": true,
        "hasPrev": false
    }
}
```

### Tạo user mới
```javascript
POST /api/user/admin/accounts
Headers: { token: "admin_token" }
Body: {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "0123456789",
    "role": "customer",
    "status": "active"
}
```

### Cập nhật user
```javascript
PUT /api/user/admin/accounts/accountId
Headers: { token: "admin_token" }
Body: {
    "name": "John Updated",
    "status": "blocked"
}
```

## Security Features
- Password hashing với bcrypt
- JWT token authentication
- Admin role verification
- Input validation
- XSS protection
- Prevent admin account manipulation

## Dependencies
### Backend
- express
- mongoose
- bcrypt
- jsonwebtoken
- validator

### Frontend
- React
- axios
- react-toastify
- tailwindcss
- react-router-dom

## Database Schema
User collection với indexes:
- email (unique)
- status (for filtering)
- role (for filtering)
- createdAt (for sorting)

## Roadmap
- [ ] Export users to Excel/CSV
- [ ] Import users from file
- [ ] User activity logs
- [ ] Email notifications
- [ ] Advanced filters (date range, registration source)
- [ ] Bulk operations (bulk delete, bulk status change)