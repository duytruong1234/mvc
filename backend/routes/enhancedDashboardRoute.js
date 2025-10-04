import express from 'express';
const router = express.Router();

/**
 * @swagger
 * /api/dashboard/enhanced-stats:
 *   get:
 *     summary: Get enhanced dashboard statistics
 *     description: Retrieve comprehensive dashboard statistics including revenue, orders, products, users, and charts data
 *     tags: [Dashboard]
 *     security:
 *       - AdminAuth: []
 *     responses:
 *       200:
 *         description: Enhanced dashboard statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Enhanced dashboard statistics retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     todayRevenue:
 *                       type: number
 *                       description: Today's total revenue
 *                       example: 3250000
 *                     monthlyRevenue:
 *                       type: number
 *                       description: Current month revenue
 *                       example: 52500000
 *                     yearlyRevenue:
 *                       type: number
 *                       description: Current year revenue
 *                       example: 648000000
 *                     todayOrders:
 *                       type: number
 *                       description: Today's order count
 *                       example: 18
 *                     monthlyOrders:
 *                       type: number
 *                       description: Current month order count
 *                       example: 525
 *                     yearlyOrders:
 *                       type: number
 *                       description: Current year order count
 *                       example: 6240
 *                     totalProducts:
 *                       type: number
 *                       description: Total products in inventory
 *                       example: 185
 *                     lowStockItems:
 *                       type: number
 *                       description: Number of low stock items
 *                       example: 12
 *                     totalUsers:
 *                       type: number
 *                       description: Total registered users
 *                       example: 1580
 *                     activeShippers:
 *                       type: number
 *                       description: Number of active shippers
 *                       example: 15
 *                     topProductSold:
 *                       type: number
 *                       description: Best selling product quantity
 *                       example: 328
 *                     topProductName:
 *                       type: string
 *                       description: Best selling product name
 *                       example: "Mũ bảo hiểm chất lượng cao A1"
 *                     newCustomers:
 *                       type: number
 *                       description: New customers this month
 *                       example: 42
 *                     revenueChange:
 *                       type: number
 *                       format: float
 *                       description: Revenue change percentage
 *                       example: 12.5
 *                     monthlyRevenueChange:
 *                       type: number
 *                       format: float
 *                       description: Monthly revenue change percentage
 *                       example: 8.3
 *                     yearlyRevenueChange:
 *                       type: number
 *                       format: float
 *                       description: Yearly revenue change percentage
 *                       example: 15.2
 *                     ordersChange:
 *                       type: number
 *                       format: float
 *                       description: Orders change percentage
 *                       example: 5.8
 *                     monthlyOrdersChange:
 *                       type: number
 *                       format: float
 *                       description: Monthly orders change percentage
 *                       example: 7.2
 *                     yearlyOrdersChange:
 *                       type: number
 *                       format: float
 *                       description: Yearly orders change percentage
 *                       example: 11.8
 *                     productsChange:
 *                       type: number
 *                       format: float
 *                       description: Products change percentage
 *                       example: 2.1
 *                     usersChange:
 *                       type: number
 *                       format: float
 *                       description: Users change percentage
 *                       example: 9.4
 *                     shippersChange:
 *                       type: number
 *                       format: float
 *                       description: Shippers change percentage
 *                       example: 1.2
 *                     newCustomersChange:
 *                       type: number
 *                       format: float
 *                       description: New customers change percentage
 *                       example: 18.5
 *                     revenueByTime:
 *                       type: array
 *                       description: Revenue data by time period
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             description: Date in DD/MM format
 *                             example: "10/09"
 *                           revenue:
 *                             type: number
 *                             description: Revenue for that date
 *                             example: 2100000
 *                           orders:
 *                             type: number
 *                             description: Order count for that date
 *                             example: 12
 *                     orderStatus:
 *                       type: array
 *                       description: Order status distribution
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             description: Order status
 *                             example: "pending"
 *                           count:
 *                             type: number
 *                             description: Number of orders with this status
 *                             example: 8
 *                     topProducts:
 *                       type: array
 *                       description: Top selling products
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             description: Product ID
 *                           name:
 *                             type: string
 *                             description: Product name
 *                             example: "Mũ bảo hiểm chất lượng cao A1"
 *                           sold:
 *                             type: number
 *                             description: Quantity sold
 *                             example: 328
 *                     topCustomers:
 *                       type: array
 *                       description: Top customers by spending
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             description: Customer ID
 *                           name:
 *                             type: string
 *                             description: Customer name
 *                             example: "Công ty TNHH Xây dựng ABC"
 *                           totalSpent:
 *                             type: number
 *                             description: Total amount spent
 *                             example: 18500000
 *                           orderCount:
 *                             type: number
 *                             description: Number of orders
 *                             example: 32
 *                     recentOrders:
 *                       type: array
 *                       description: Recent orders
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             description: Order ID
 *                           customerName:
 *                             type: string
 *                             description: Customer name
 *                             example: "Công ty TNHH Xây dựng ABC"
 *                           amount:
 *                             type: number
 *                             description: Order amount
 *                             example: 3250000
 *                           status:
 *                             type: string
 *                             description: Order status
 *                             example: "pending"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                             description: Order creation date
 *                           items:
 *                             type: number
 *                             description: Number of items in order
 *                             example: 15
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/enhanced-stats', async (req, res) => {
  try {
    // Sample enhanced dashboard data
    // In a real application, this would fetch from database
    const enhancedStats = {
      // Overview Cards Data
      todayRevenue: 3250000,
      monthlyRevenue: 52500000,
      yearlyRevenue: 648000000,
      todayOrders: 18,
      monthlyOrders: 525,
      yearlyOrders: 6240,
      totalProducts: 185,
      lowStockItems: 12,
      totalUsers: 1580,
      activeShippers: 15,
      topProductSold: 328,
      topProductName: 'Mũ bảo hiểm chất lượng cao A1',
      newCustomers: 42,
      
      // Change percentages for overview cards
      revenueChange: 12.5,
      monthlyRevenueChange: 8.3,
      yearlyRevenueChange: 15.2,
      ordersChange: 5.8,
      monthlyOrdersChange: 7.2,
      yearlyOrdersChange: 11.8,
      productsChange: 2.1,
      usersChange: 9.4,
      shippersChange: 1.2,
      newCustomersChange: 18.5,
      
      // Charts Data
      revenueByTime: [
        { date: '10/09', revenue: 2100000, orders: 12 },
        { date: '11/09', revenue: 2850000, orders: 16 },
        { date: '12/09', revenue: 1950000, orders: 11 },
        { date: '13/09', revenue: 3200000, orders: 19 },
        { date: '14/09', revenue: 2750000, orders: 14 },
        { date: '15/09', revenue: 3850000, orders: 22 },
        { date: '16/09', revenue: 3250000, orders: 18 }
      ],
      
      orderStatus: [
        { _id: 'pending', count: 8 },
        { _id: 'processing', count: 12 },
        { _id: 'shipped', count: 15 },
        { _id: 'delivered', count: 35 },
        { _id: 'cancelled', count: 3 }
      ],
      
      topProducts: [
        { _id: '1', name: 'Mũ bảo hiểm chất lượng cao A1', sold: 328 },
        { _id: '2', name: 'Găng tay chống cắt level 5', sold: 265 },
        { _id: '3', name: 'Giày bảo hộ chống thấm S3', sold: 198 },
        { _id: '4', name: 'Kính bảo hộ chống sương mù', sold: 187 },
        { _id: '5', name: 'Áo phản quang 3M cao cấp', sold: 142 },
        { _id: '6', name: 'Khẩu trang N95 y tế', sold: 128 }
      ],
      
      topCustomers: [
        { _id: '1', name: 'Công ty TNHH Xây dựng ABC', totalSpent: 18500000, orderCount: 32 },
        { _id: '2', name: 'Xí nghiệp Cơ khí XYZ', totalSpent: 15200000, orderCount: 24 },
        { _id: '3', name: 'Công ty Cổ phần Thép DEF', totalSpent: 12800000, orderCount: 19 },
        { _id: '4', name: 'Nhà máy Sản xuất GHI', totalSpent: 9650000, orderCount: 16 },
        { _id: '5', name: 'Tập đoàn Công nghiệp JKL', totalSpent: 8420000, orderCount: 14 }
      ],
      
      // Tables Data
      recentOrders: [
        { 
          _id: '66f1234567890abcdef12345', 
          customerName: 'Công ty TNHH Xây dựng ABC', 
          amount: 3250000, 
          status: 'pending', 
          createdAt: new Date(),
          items: 15
        },
        { 
          _id: '66f1234567890abcdef12346', 
          customerName: 'Xí nghiệp Cơ khí XYZ', 
          amount: 2180000, 
          status: 'processing', 
          createdAt: new Date(Date.now() - 1800000),
          items: 8
        },
        { 
          _id: '66f1234567890abcdef12347', 
          customerName: 'Công ty Cổ phần Thép DEF', 
          amount: 4520000, 
          status: 'shipped', 
          createdAt: new Date(Date.now() - 3600000),
          items: 22
        },
        { 
          _id: '66f1234567890abcdef12348', 
          customerName: 'Nhà máy Sản xuất GHI', 
          amount: 1850000, 
          status: 'delivered', 
          createdAt: new Date(Date.now() - 7200000),
          items: 6
        },
        { 
          _id: '66f1234567890abcdef12349', 
          customerName: 'Tập đoàn Công nghiệp JKL', 
          amount: 2950000, 
          status: 'delivered', 
          createdAt: new Date(Date.now() - 10800000),
          items: 12
        }
      ],
      
      lowStockProducts: [
        { _id: '1', name: 'Mũ bảo hiểm loại 1 - Màu trắng', stock: 4, sku: 'MBH001', unit: 'cái' },
        { _id: '2', name: 'Găng tay chống acid đặc biệt', stock: 2, sku: 'GTC002', unit: 'đôi' },
        { _id: '3', name: 'Giày chống điện 10KV', stock: 7, sku: 'GCD003', unit: 'đôi' },
        { _id: '4', name: 'Kính hàn tự động số 11', stock: 1, sku: 'KHT004', unit: 'cái' },
        { _id: '5', name: 'Áo chống hóa chất PVC', stock: 5, sku: 'ACH005', unit: 'cái' },
        { _id: '6', name: 'Mặt nạ phòng độc 3M', stock: 3, sku: 'MNP006', unit: 'cái' }
      ],
      
      activeShippersList: [
        { 
          _id: '1', 
          name: 'Nguyễn Văn An', 
          phone: '0901234567', 
          status: 'active', 
          area: 'Quận 1, TP.HCM', 
          todayDeliveries: 12, 
          rating: 4.9,
          totalDeliveries: 486
        },
        { 
          _id: '2', 
          name: 'Trần Thị Bình', 
          phone: '0907654321', 
          status: 'available', 
          area: 'Quận 3, TP.HCM', 
          todayDeliveries: 8, 
          rating: 4.7,
          totalDeliveries: 325
        },
        { 
          _id: '3', 
          name: 'Lê Văn Cường', 
          phone: '0909876543', 
          status: 'busy', 
          area: 'Quận 7, TP.HCM', 
          todayDeliveries: 15, 
          rating: 4.8,
          totalDeliveries: 521
        },
        { 
          _id: '4', 
          name: 'Phạm Thị Dung', 
          phone: '0912345678', 
          status: 'active', 
          area: 'Quận Bình Thạnh, TP.HCM', 
          todayDeliveries: 10, 
          rating: 4.6,
          totalDeliveries: 298
        }
      ],
      
      // Reviews Data
      reviews: {
        total: 1245,
        averageRating: 4.4,
        breakdown: [
          { stars: 5, count: 652 },
          { stars: 4, count: 398 },
          { stars: 3, count: 125 },
          { stars: 2, count: 48 },
          { stars: 1, count: 22 }
        ]
      },
      
      recentReviews: [
        { 
          _id: '1', 
          rating: 5, 
          productName: 'Mũ bảo hiểm chất lượng cao A1', 
          comment: 'Sản phẩm chất lượng tuyệt vời, giao hàng nhanh chóng', 
          createdAt: new Date(),
          customerName: 'Nguyễn Văn A'
        },
        { 
          _id: '2', 
          rating: 4, 
          productName: 'Găng tay chống cắt level 5', 
          comment: 'Rất hài lòng với chất lượng, sẽ mua lại', 
          createdAt: new Date(Date.now() - 3600000),
          customerName: 'Trần Thị B'
        },
        { 
          _id: '3', 
          rating: 5, 
          productName: 'Giày bảo hộ chống thấm S3', 
          comment: 'Đúng như mô tả, rất chắc chắn', 
          createdAt: new Date(Date.now() - 7200000),
          customerName: 'Lê Văn C'
        }
      ],
      
      lowRatedProducts: [
        { _id: '1', name: 'Kính bảo hộ cơ bản K100', averageRating: 2.3, reviewCount: 18, negativePercentage: 78 },
        { _id: '2', name: 'Găng tay vải thô G50', averageRating: 2.8, reviewCount: 12, negativePercentage: 67 },
        { _id: '3', name: 'Áo phản quang giá rẻ A20', averageRating: 2.1, reviewCount: 24, negativePercentage: 83 }
      ],
      
      negativeReviews: [
        { 
          _id: '1', 
          rating: 2, 
          productName: 'Kính bảo hộ cơ bản K100', 
          comment: 'Chất lượng không tốt, dễ vỡ kính', 
          createdAt: new Date(Date.now() - 3600000),
          customerName: 'Phạm Văn D'
        },
        { 
          _id: '2', 
          rating: 1, 
          productName: 'Găng tay vải thô G50', 
          comment: 'Rách sau 2 ngày sử dụng, không đáng tiền', 
          createdAt: new Date(Date.now() - 7200000),
          customerName: 'Hoàng Thị E'
        }
      ],
      
      // Inventory Data
      inventory: {
        totalStock: 3850,
        totalValue: 185000000,
        categories: [
          { _id: '1', name: 'Mũ bảo hiểm', stock: 1250 },
          { _id: '2', name: 'Găng tay bảo hộ', stock: 850 },
          { _id: '3', name: 'Giày bảo hộ', stock: 650 },
          { _id: '4', name: 'Kính bảo hộ', stock: 480 },
          { _id: '5', name: 'Áo phản quang', stock: 380 },
          { _id: '6', name: 'Thiết bị đo lường', stock: 240 }
        ],
        stockAlerts: [
          { _id: '1', productName: 'Mũ bảo hiểm loại 1 - Màu trắng', currentStock: 4 },
          { _id: '2', productName: 'Găng tay chống acid đặc biệt', currentStock: 2 },
          { _id: '3', name: 'Kính hàn tự động số 11', currentStock: 1 }
        ]
      },
      
      stockMovement: {
        recentInbound: [
          { _id: '1', productName: 'Mũ bảo hiểm mới 2024', quantity: 150, date: new Date() },
          { _id: '2', productName: 'Găng tay cao su chống hóa chất', quantity: 80, date: new Date(Date.now() - 3600000) },
          { _id: '3', productName: 'Giày bảo hộ thương hiệu Eurofort', quantity: 60, date: new Date(Date.now() - 7200000) }
        ],
        recentOutbound: [
          { _id: '1', productName: 'Giày bảo hộ chống thấm S3', quantity: 35, date: new Date() },
          { _id: '2', productName: 'Kính bảo hộ chống sương mù', quantity: 28, date: new Date(Date.now() - 1800000) },
          { _id: '3', productName: 'Áo phản quang 3M cao cấp', quantity: 22, date: new Date(Date.now() - 3600000) }
        ],
        todayInbound: 290,
        todayOutbound: 125
      },
      
      slowMovingProducts: [
        { _id: '1', name: 'Mũ cứu sinh màu cam cũ', daysInStock: 245, currentStock: 35, monthlySales: 1 },
        { _id: '2', name: 'Găng tay da bò cũ', daysInStock: 180, currentStock: 28, monthlySales: 2 },
        { _id: '3', name: 'Kính bảo hộ model cũ', daysInStock: 156, currentStock: 18, monthlySales: 1 }
      ],
      
      deadStock: [
        { _id: '1', name: 'Kính bảo hộ lỗi thời model 2019', daysNoSales: 120, currentStock: 45, value: 2250000 },
        { _id: '2', name: 'Găng tay cũ không bán được', daysNoSales: 95, currentStock: 22, value: 880000 }
      ],
      
      // Notification triggers
      pendingOrders: 8,
      complaints: 3,
      returnRequests: 5,
      paymentIssues: 2,
      shippingIssues: 1
    };

    res.json({ success: true, ...enhancedStats });
  } catch (error) {
    console.error('Error fetching enhanced dashboard stats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi server khi lấy dữ liệu dashboard nâng cao' 
    });
  }
});

export default router;