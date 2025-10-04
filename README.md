# SafetyPro E-commerce Platform 🛡️

Một nền tảng thương mại điện tử toàn diện cho thiết bị bảo hộ lao động với hệ thống quản lý đa vai trò.

## 🏗️ Kiến trúc hệ thống

### Frontend Applications
- **Customer Frontend** (`/frontend`) - React + Vite + Tailwind CSS
- **Admin Dashboard** (`/admin`) - React + Vite + Tailwind CSS + Recharts
- **Shipper Dashboard** (`/shipper-dashboard`) - React + Vite + Tailwind CSS

### Backend API
- **Express.js Server** (`/backend`) - Node.js + MongoDB + Socket.IO
- **RESTful APIs** với Swagger documentation
- **Real-time notifications** qua WebSocket

## 🚀 Cài đặt và chạy

### Yêu cầu hệ thống
- Node.js >= 18.0.0
- MongoDB >= 5.0
- npm hoặc yarn

### 1. Clone repository
```bash
git clone <repository-url>
cd ecommerce-app
```

### 2. Cài đặt dependencies

#### Backend
```bash
cd backend
npm install
cp .env.example .env
# Điền thông tin vào .env file
```

#### Frontend
```bash
cd ../frontend
npm install
```

#### Admin Dashboard
```bash
cd ../admin
npm install
```

#### Shipper Dashboard
```bash
cd ../shipper-dashboard
npm install
```

### 3. Khởi động các service

#### Terminal 1: Backend
```bash
cd backend
npm run dev
# Server chạy trên http://localhost:4000
```

#### Terminal 2: Frontend
```bash
cd frontend
npm run dev
# Frontend chạy trên http://localhost:5173
```

#### Terminal 3: Admin
```bash
cd admin
npm run dev
# Admin chạy trên http://localhost:5174
```

#### Terminal 4: Shipper
```bash
cd shipper-dashboard
npm run dev
# Shipper chạy trên http://localhost:5175
```

## 📋 Tính năng chính

### 👤 Customer Features
- 🛒 Shopping cart với persistent storage
- ❤️ Wishlist management
- 📦 Order tracking với real-time updates
- 💳 Multiple payment methods (COD, Stripe)
- ⭐ Product reviews và ratings
- 🏷️ Coupon system
- 📧 Email notifications
- 🔍 Advanced product search và filtering

### 👨‍💼 Admin Features
- 📊 Dashboard với analytics
- 📦 Product management (CRUD)
- 👥 User management
- 📋 Order management
- 🚚 Shipper assignment
- 📈 Sales reports
- 🎫 Coupon management
- 💬 Chatbot management

### 🚚 Shipper Features
- 📍 Real-time order assignment
- 🗺️ Delivery tracking
- 📱 Mobile-optimized interface
- 💰 Delivery fee calculation
- ⭐ Customer rating system

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI Framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Routing
- **React Toastify** - Notifications
- **Socket.io-client** - Real-time communication

### Backend
- **Node.js** + **Express.js** - Server
- **MongoDB** + **Mongoose** - Database
- **JWT** - Authentication
- **Socket.io** - Real-time features
- **Stripe** - Payment processing
- **Cloudinary** - Image hosting
- **Nodemailer** - Email service

### DevOps
- **PM2** - Process management
- **ESLint** - Code linting
- **Swagger** - API documentation

## 📁 Cấu trúc thư mục

```
ecommerce-app/
├── frontend/           # Customer frontend
├── admin/             # Admin dashboard
├── shipper-dashboard/ # Shipper interface
├── backend/           # Express.js API server
├── shared/            # Shared utilities
├── uploads/           # File uploads
├── hinh_anh/         # Static images
└── *.md              # Documentation
```

## 🔧 Scripts hữu ích

### Backend
```bash
npm run dev      # Development server
npm start        # Production server
npm run pm2:start # PM2 production
```

### Frontend Apps
```bash
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview build
```

## 📚 Documentation

- [Order Management](./ORDER_MANAGEMENT_README.md)
- [Product Management](./PRODUCT_MANAGEMENT_README.md)
- [User Management](./USER_MANAGEMENT_README.md)
- [Track Order](./TRACK_ORDER_README.md)

## 🤝 Đóng góp

1. Fork project
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👥 Authors

- **Developer Team** - Initial work

## 🙏 Acknowledgments

- React community
- Open source contributors
- Safety equipment industry partners