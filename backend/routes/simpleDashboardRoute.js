import express from 'express';
const router = express.Router();

/**
 * @swagger
 * /api/simple-dashboard/simple-stats:
 *   get:
 *     summary: Get simple dashboard statistics
 *     description: Retrieve basic dashboard statistics including revenue, orders, products, and recent activities
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Simple dashboard statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 totalRevenue:
 *                   type: number
 *                   description: Total revenue amount
 *                   example: 145000000
 *                 totalOrders:
 *                   type: number
 *                   description: Total number of orders
 *                   example: 2156
 *                 totalProducts:
 *                   type: number
 *                   description: Total number of products
 *                   example: 284
 *                 totalCustomers:
 *                   type: number
 *                   description: Total number of customers
 *                   example: 1847
 *                 revenueChart:
 *                   type: array
 *                   description: Revenue data for the last 7 days
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         description: Date in Vietnamese format
 *                         example: "12 thg 1"
 *                       revenue:
 *                         type: number
 *                         description: Daily revenue amount
 *                         example: 2500000
 *                 orderStatusChart:
 *                   type: array
 *                   description: Order status distribution
 *                   items:
 *                     type: object
 *                     properties:
 *                       status:
 *                         type: string
 *                         description: Order status
 *                         example: "Đã giao"
 *                       count:
 *                         type: number
 *                         description: Number of orders with this status
 *                         example: 1024
 *                       color:
 *                         type: string
 *                         description: Color code for chart
 *                         example: "#22c55e"
 *                 topProducts:
 *                   type: array
 *                   description: Top selling products
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                         description: Product name
 *                         example: "Mũ bảo hiểm A1"
 *                       sold:
 *                         type: number
 *                         description: Units sold
 *                         example: 328
 *                       revenue:
 *                         type: number
 *                         description: Revenue from this product
 *                         example: 16400000
 *                 recentOrders:
 *                   type: array
 *                   description: Recent orders
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         description: Order ID
 *                         example: "#ORD-001"
 *                       customer:
 *                         type: string
 *                         description: Customer name
 *                         example: "Công ty TNHH Xây dựng ABC"
 *                       total:
 *                         type: number
 *                         description: Order total amount
 *                         example: 3250000
 *                       status:
 *                         type: string
 *                         description: Order status
 *                         example: "Chờ xác nhận"
 *                       time:
 *                         type: string
 *                         description: Time since order was placed
 *                         example: "3 phút trước"
 *                 lowStockProducts:
 *                   type: array
 *                   description: Products with low stock levels
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                         description: Product name
 *                         example: "Mũ bảo hiểm loại 1 - Màu trắng"
 *                       stock:
 *                         type: number
 *                         description: Current stock level
 *                         example: 4
 *                       threshold:
 *                         type: number
 *                         description: Minimum stock threshold
 *                         example: 20
 *                       status:
 *                         type: string
 *                         description: Stock status
 *                         example: "Nguy hiểm"
 *                 notifications:
 *                   type: array
 *                   description: Recent notifications
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: number
 *                         description: Notification ID
 *                         example: 1
 *                       type:
 *                         type: string
 *                         description: Notification type
 *                         example: "order"
 *                       message:
 *                         type: string
 *                         description: Notification message
 *                         example: "Có 5 đơn hàng mới cần xử lý ngay"
 *                       time:
 *                         type: string
 *                         description: Time since notification
 *                         example: "2 phút trước"
 *                       urgent:
 *                         type: boolean
 *                         description: Whether notification is urgent
 *                         example: true
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Lỗi server khi lấy dữ liệu dashboard đơn giản"
 */
// Simple Dashboard Stats Route
router.get('/simple-stats', async (req, res) => {
  try {
    // Tạo dữ liệu mẫu cho dashboard đơn giản
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      last7Days.push({
        date: date.toLocaleDateString('vi-VN', { month: 'short', day: 'numeric' }),
        revenue: Math.floor(Math.random() * 3000000) + 2000000
      });
    }

    const simpleDashboardData = {
      // Số liệu tổng quan
      totalRevenue: 145000000,
      totalOrders: 2156,
      totalProducts: 284,
      totalCustomers: 1847,
      
      // Dữ liệu biểu đồ
      revenueChart: last7Days,
      orderStatusChart: [
        { status: 'Đã giao', count: 1024, color: '#22c55e' },
        { status: 'Đang giao', count: 387, color: '#3b82f6' },
        { status: 'Đang xử lý', count: 245, color: '#f59e0b' },
        { status: 'Chờ xác nhận', count: 98, color: '#ef4444' }
      ],
      topProducts: [
        { name: 'Mũ bảo hiểm A1', sold: 328, revenue: 16400000 },
        { name: 'Găng tay chống cắt Level 5', sold: 265, revenue: 13250000 },
        { name: 'Giày bảo hộ S3 chống thấm', sold: 198, revenue: 9900000 },
        { name: 'Kính bảo hộ chống sương', sold: 187, revenue: 9350000 },
        { name: 'Áo phản quang 3M', sold: 142, revenue: 7100000 }
      ],
      
      // Dữ liệu bảng
      recentOrders: [
        { 
          id: '#ORD-001', 
          customer: 'Công ty TNHH Xây dựng ABC', 
          total: 3250000, 
          status: 'Chờ xác nhận', 
          time: '3 phút trước' 
        },
        { 
          id: '#ORD-002', 
          customer: 'Xí nghiệp Cơ khí XYZ', 
          total: 2180000, 
          status: 'Đang xử lý', 
          time: '18 phút trước' 
        },
        { 
          id: '#ORD-003', 
          customer: 'Công ty Cổ phần Thép DEF', 
          total: 4520000, 
          status: 'Đang giao', 
          time: '45 phút trước' 
        },
        { 
          id: '#ORD-004', 
          customer: 'Nhà máy Sản xuất GHI', 
          total: 1850000, 
          status: 'Đã giao', 
          time: '2 giờ trước' 
        },
        { 
          id: '#ORD-005', 
          customer: 'Tập đoàn Công nghiệp JKL', 
          total: 5950000, 
          status: 'Đã giao', 
          time: '3 giờ trước' 
        }
      ],
      lowStockProducts: [
        { 
          name: 'Mũ bảo hiểm loại 1 - Màu trắng', 
          stock: 4, 
          threshold: 20, 
          status: 'Nguy hiểm' 
        },
        { 
          name: 'Găng tay chống acid đặc biệt', 
          stock: 8, 
          threshold: 25, 
          status: 'Cảnh báo' 
        },
        { 
          name: 'Giày chống điện 10KV', 
          stock: 12, 
          threshold: 30, 
          status: 'Cảnh báo' 
        },
        { 
          name: 'Kính hàn tự động số 11', 
          stock: 2, 
          threshold: 15, 
          status: 'Nguy hiểm' 
        },
        { 
          name: 'Mặt nạ phòng độc 3M', 
          stock: 6, 
          threshold: 20, 
          status: 'Cảnh báo' 
        }
      ],
      
      // Thông báo
      notifications: [
        { 
          id: 1, 
          type: 'order', 
          message: 'Có 5 đơn hàng mới cần xử lý ngay', 
          time: '2 phút trước', 
          urgent: true 
        },
        { 
          id: 2, 
          type: 'stock', 
          message: 'Mũ bảo hiểm loại 1 chỉ còn 4 chiếc', 
          time: '15 phút trước', 
          urgent: true 
        },
        { 
          id: 3, 
          type: 'delivery', 
          message: 'Đơn hàng #ORD-004 đã giao thành công', 
          time: '2 giờ trước', 
          urgent: false 
        },
        { 
          id: 4, 
          type: 'stock', 
          message: 'Cần nhập thêm 6 loại sản phẩm khác nhau', 
          time: '3 giờ trước', 
          urgent: false 
        },
        { 
          id: 5, 
          type: 'order', 
          message: 'Doanh thu hôm nay đã đạt 8.5 triệu VND', 
          time: '4 giờ trước', 
          urgent: false 
        }
      ]
    };

    res.json({ success: true, ...simpleDashboardData });
  } catch (error) {
    console.error('Error fetching simple dashboard stats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi server khi lấy dữ liệu dashboard đơn giản' 
    });
  }
});

export default router;