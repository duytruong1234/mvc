import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/mongodb.js'
import connectCloudinary from './config/cloudinary.js'
import userRouter from './routes/userRoute.js'
import productRouter from './routes/productRoute.js'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'
import inventoryRouter from './routes/inventoryRoute.js'
import shipperRouter from './routes/shipperRoute.js'
import shipperManagementRouter from './routes/shipperManagementRoute.js'
import newsletterRouter from './routes/newsletterRoute.js'
import contactRouter from './routes/contactRoute.js'
import wishlistRouter from './routes/wishlistRoute.js'
import reviewRouter from './routes/reviewRoute.js'
import testRouter from './routes/testRoute.js'
import couponRouter from './routes/couponRoute.js'
import chatbotRouter from './routes/chatbotRoute.js'
import botReplyRouter from './routes/botReplyRoute.js'
import paymentRouter from './routes/paymentRoute.js'
import testEmailRouter from './routes/testEmailRoute.js'
import safetyDashboardRouter from './routes/safetyDashboardRoute.js'
import enhancedDashboardRouter from './routes/enhancedDashboardRoute.js'
import simpleDashboardRouter from './routes/simpleDashboardRoute.js'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

// ⬇️ MỚI
import http from 'http'
import { Server } from 'socket.io'

// Swagger configuration
import { specs, swaggerUi } from './config/swagger.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load environment variables
dotenv.config({ path: __dirname + '/.env' }) // Đảm bảo nạp đúng file .env tuyệt đối

// App Config
const app = express()
const port = process.env.PORT || 4000

// ⬇️ MỚI: HTTP server + Socket.IO
const server = http.createServer(app)
const allowedOrigins = ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176'];
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET','POST'],
    credentials: true
  }
})
// Cho controller/router truy cập io
app.set('io', io)

// Socket logs / join room admins
io.on('connection', (socket) => {
  console.log('✅ Socket connected:', socket.id)
  socket.on('auth', ({ role }) => {
    console.log('auth payload:', role)
    if (role === 'admin') {
      socket.join('admins');
      console.log('joined room admins:', socket.id)
    }
  })
})
// Add error handling for unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Promise Rejection:', err);
});
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

connectDB()
connectCloudinary()

// middlewares
app.use(express.json())
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}))

// Serve static files từ thư mục uploads
app.use('/uploads', express.static(__dirname + '/uploads'))

// Swagger UI setup
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: "E-Commerce API Documentation",
    swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        docExpansion: 'none',
        filter: true,
        showExtensions: true,
        showCommonExtensions: true,
        tryItOutEnabled: true
    }
}))

// API documentation endpoint
app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(specs);
});

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// api endpoints
app.use('/api/user', userRouter)
app.use('/api/product', productRouter)
app.use('/api/cart', cartRouter)
app.use('/api/order', orderRouter)
app.use('/api/inventory', inventoryRouter)
app.use('/api/shipper', shipperRouter)              // API cho ứng dụng shipper
app.use('/api/shipper-management', shipperManagementRouter) // API cho admin quản lý shipper
app.use('/api/newsletter', newsletterRouter)        // API cho newsletter/email subscription
app.use('/api/contact', contactRouter)             // API cho contact messages
app.use('/api/wishlist', wishlistRouter)            // API cho wishlist/sản phẩm yêu thích
app.use('/api/review', reviewRouter)                // API cho review/đánh giá sản phẩm
app.use('/api/coupon', couponRouter)                // API cho mã giảm giá
app.use('/api/chatbot', chatbotRouter)              // API cho chatbot
app.use('/api/bot-replies', botReplyRouter)         // API cho quản lý bot replies
app.use('/api/payment', paymentRouter)              // API cho thanh toán
app.use('/api/test-email', testEmailRouter)         // API cho test email
app.use('/api/safety-dashboard', safetyDashboardRouter) // API cho safety equipment dashboard
app.use('/api/dashboard', enhancedDashboardRouter)  // API cho enhanced dashboard
app.use('/api/dashboard', simpleDashboardRouter)    // API cho simple dashboard
app.use('/api/test-utils', testRouter)               // Test utilities

// Test endpoint
app.get('/api/test', (req, res) => {
    const response = { success: true, message: 'Backend is working!', timestamp: new Date().toISOString() };
    res.json(response);
});

app.get('/', (req, res) => {
    res.send("API Working")
})

// ⬇️ MỚI: dùng server.listen
server.listen(port, () => {
    console.log(`⚡ Server running on http://localhost:${port}`);
    console.log(`Test endpoint available at http://localhost:${port}/api/test`);
});
