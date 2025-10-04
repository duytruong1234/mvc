import User from '../models/userModel.js';
import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import mongoose from 'mongoose';

// Get comprehensive safety equipment dashboard statistics
export const getSafetyDashboardStats = async (req, res) => {
  try {
    // Calculate date ranges
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const last7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    // 1. KPI Metrics
    const [
      totalRevenue,
      totalOrders,
      newCustomers,
      productsSold,
      lowStockItems
    ] = await Promise.all([
      // Total Revenue (this month)
      Order.aggregate([
        { $match: { 
          status: 'Đã giao hàng',
          createdAt: { $gte: startOfMonth }
        }},
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),

      // Total Orders (this month)
      Order.countDocuments({ createdAt: { $gte: startOfMonth } }),

      // New Customers (this month)
      User.countDocuments({ 
        role: 'user',
        createdAt: { $gte: startOfMonth }
      }),

      // Products Sold (this month)
      Order.aggregate([
        { $match: { 
          createdAt: { $gte: startOfMonth },
          status: { $ne: 'Đã hủy' }
        }},
        { $unwind: '$items' },
        { $group: { _id: null, total: { $sum: '$items.quantity' } } }
      ]),

      // Low Stock Items (quantity < 10)
      Product.countDocuments({ quantity: { $lt: 10 } })
    ]);

    // 2. Revenue data for last 7 days
    const revenueData = await Order.aggregate([
      {
        $match: {
          status: 'Đã giao hàng',
          createdAt: { $gte: last7Days }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          revenue: { $sum: '$amount' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } },
      {
        $project: {
          date: {
            $dateToString: {
              format: "%d/%m",
              date: { $dateFromString: { dateString: "$_id" } }
            }
          },
          revenue: 1,
          orders: 1
        }
      }
    ]);

    // 3. Product Categories Distribution
    const productCategories = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      },
      {
        $lookup: {
          from: 'orders',
          let: { category: '$_id' },
          pipeline: [
            { $unwind: '$items' },
            {
              $lookup: {
                from: 'products',
                localField: 'items.productId',
                foreignField: '_id',
                as: 'product'
              }
            },
            { $unwind: '$product' },
            { $match: { $expr: { $eq: ['$product.category', '$$category'] } } },
            { $group: { _id: null, sold: { $sum: '$items.quantity' } } }
          ],
          as: 'salesData'
        }
      },
      {
        $project: {
          category: '$_id',
          count: 1,
          sold: { $ifNull: [{ $arrayElemAt: ['$salesData.sold', 0] }, 0] },
          percentage: {
            $multiply: [
              { $divide: ['$count', { $sum: '$count' }] },
              100
            ]
          }
        }
      },
      { $sort: { sold: -1 } }
    ]);

    // Calculate total for percentage
    const totalProducts = await Product.countDocuments();
    const enhancedCategories = productCategories.map(cat => ({
      ...cat,
      percentage: Math.round((cat.count / totalProducts) * 100)
    }));

    // 4. Order Status Distribution
    const orderStatus = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          status: '$_id',
          count: 1,
          percentage: {
            $multiply: [
              { $divide: ['$count', { $sum: '$count' }] },
              100
            ]
          }
        }
      }
    ]);

    const totalOrders2 = await Order.countDocuments();
    const enhancedOrderStatus = orderStatus.map(status => ({
      ...status,
      percentage: Math.round((status.count / totalOrders2) * 100)
    }));

    // 5. Top Products
    const topProducts = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          sales: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $project: {
          name: '$product.name',
          sales: 1,
          revenue: 1
        }
      },
      { $sort: { sales: -1 } },
      { $limit: 5 }
    ]);

    // 6. Top Customers
    const topCustomers = await Order.aggregate([
      {
        $group: {
          _id: '$userId',
          orders: { $sum: 1 },
          totalSpent: { $sum: '$amount' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          name: '$user.name',
          orders: 1,
          totalSpent: 1
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 }
    ]);

    // 7. Regional Orders (by address)
    const regionalOrders = await Order.aggregate([
      {
        $group: {
          _id: '$address.city',
          orders: { $sum: 1 }
        }
      },
      {
        $project: {
          name: '$_id',
          orders: 1
        }
      },
      { $sort: { orders: -1 } },
      { $limit: 10 }
    ]);

    // 8. Conversion Funnel (mock data - implement based on your tracking)
    const totalUsers = await User.countDocuments({ role: 'user' });
    const usersWithOrders = await Order.distinct('userId');
    const completedOrders = await Order.countDocuments({ status: 'Đã giao hàng' });
    
    const conversionFunnel = [
      {
        name: 'Khách truy cập',
        count: totalUsers,
        percentage: 100
      },
      {
        name: 'Thêm vào giỏ',
        count: Math.round(totalUsers * 0.3),
        percentage: 30
      },
      {
        name: 'Đặt hàng',
        count: usersWithOrders.length,
        percentage: Math.round((usersWithOrders.length / totalUsers) * 100)
      },
      {
        name: 'Hoàn thành',
        count: completedOrders,
        percentage: Math.round((completedOrders / totalUsers) * 100)
      }
    ];

    // 9. Revenue by Equipment Groups
    const equipmentGroups = [
      'Mũ bảo hiểm',
      'Găng tay bảo hộ',
      'Giày bảo hộ',
      'Áo bảo hộ',
      'Kính bảo hộ',
      'Khẩu trang'
    ];

    const revenueByGroup = await Product.aggregate([
      {
        $match: {
          category: { $in: equipmentGroups }
        }
      },
      {
        $lookup: {
          from: 'orders',
          let: { productId: '$_id' },
          pipeline: [
            { $unwind: '$items' },
            { $match: { $expr: { $eq: ['$items.productId', '$$productId'] } } },
            {
              $group: {
                _id: null,
                revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
              }
            }
          ],
          as: 'salesData'
        }
      },
      {
        $group: {
          _id: '$category',
          revenue: { 
            $sum: { 
              $ifNull: [{ $arrayElemAt: ['$salesData.revenue', 0] }, 0] 
            }
          }
        }
      },
      {
        $project: {
          name: '$_id',
          revenue: 1
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    // Calculate percentages for revenue by group
    const totalGroupRevenue = revenueByGroup.reduce((sum, group) => sum + group.revenue, 0);
    const enhancedRevenueByGroup = revenueByGroup.map(group => ({
      ...group,
      percentage: totalGroupRevenue > 0 ? Math.round((group.revenue / totalGroupRevenue) * 100) : 0
    }));

    // Return comprehensive dashboard data
    res.json({
      success: true,
      data: {
        // KPI Metrics
        totalRevenue: totalRevenue && totalRevenue[0] ? totalRevenue[0].total || 0 : 0,
        totalOrders: totalOrders || 0,
        newCustomers: newCustomers || 0,
        productsSold: productsSold && productsSold[0] ? productsSold[0].total || 0 : 0,
        lowStockItems: lowStockItems || 0,

        // Chart Data
        revenueData: revenueData || [],
        productCategories: enhancedCategories || [],
        orderStatus: enhancedOrderStatus || [],
        topProducts: topProducts || [],
        topCustomers: topCustomers || [],
        regionalOrders: regionalOrders || [],
        conversionFunnel: conversionFunnel || [],
        revenueByGroup: enhancedRevenueByGroup || []
      }
    });

  } catch (error) {
    console.error('Error fetching safety dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy dữ liệu dashboard',
      error: error.message
    });
  }
};

export default {
  getSafetyDashboardStats
};