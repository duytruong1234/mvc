// controllers/orderStatsController.js
import orderModel from "../models/orderModel.js";

export const getOrderStats = async (_req, res, next) => {
  try {
    const start = new Date(); start.setHours(0,0,0,0);
    const end   = new Date(); end.setHours(23,59,59,999);
    const startMs = start.getTime();
    const endMs   = end.getTime();

    const todayAgg = await orderModel.aggregate([
      { $match: { date: { $gte: startMs, $lte: endMs } } },
      { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: "$amount" } } }
    ]);

    const allAgg = await orderModel.aggregate([
      { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: "$amount" } } }
    ]);

    const byStatus = await orderModel.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    
    // Thêm thống kê doanh thu theo phương thức thanh toán
    const byPaymentMethod = await orderModel.aggregate([
      { $group: { _id: "$paymentMethod", count: { $sum: 1 }, totalRevenue: { $sum: "$amount" } } }
    ]);
    
    // Thêm thống kê doanh thu theo 7 ngày gần nhất
    const last7Days = await getLast7DaysStats();

    res.json({
      success: true,
      todayOrders:  todayAgg[0]?.orders  || 0,
      todayRevenue: todayAgg[0]?.revenue || 0,
      totalOrders:  allAgg[0]?.orders    || 0,
      totalRevenue: allAgg[0]?.revenue   || 0,
      byStatus,
      byPaymentMethod,
      last7Days
    });
  } catch (e) { next(e) }
};

export const emitStats = async (io) => {
  try {
    const start = new Date(); start.setHours(0,0,0,0);
    const end   = new Date(); end.setHours(23,59,59,999);
    const startMs = start.getTime();
    const endMs   = end.getTime();

    const todayAgg = await orderModel.aggregate([
      { $match: { date: { $gte: startMs, $lte: endMs } } },
      { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: "$amount" } } }
    ]);

    const allAgg = await orderModel.aggregate([
      { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: "$amount" } } }
    ]);

    const byStatus = await orderModel.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    
    // Thêm thống kê doanh thu theo phương thức thanh toán
    const byPaymentMethod = await orderModel.aggregate([
      { $group: { _id: "$paymentMethod", count: { $sum: 1 }, totalRevenue: { $sum: "$amount" } } }
    ]);
    
    // Thêm thống kê doanh thu theo 7 ngày gần nhất
    const last7Days = await getLast7DaysStats();

    const statsData = {
      todayOrders:  todayAgg[0]?.orders  || 0,
      todayRevenue: todayAgg[0]?.revenue || 0,
      totalOrders:  allAgg[0]?.orders    || 0,
      totalRevenue: allAgg[0]?.revenue   || 0,
      byStatus,
      byPaymentMethod,
      last7Days
    };
    console.log('[emitStats] Emitting stats:update to admins:', statsData);
    io.to('admins').emit('stats:update', statsData);
  } catch (e) {
    console.error('emitStats error:', e.message);
  }
};

// Hàm tính doanh thu 7 ngày gần nhất
async function getLast7DaysStats() {
  // Lấy ngày hiện tại
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Mảng lưu kết quả
  const results = [];
  
  // Lặp qua 7 ngày gần nhất
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    const nextDay = new Date(date);
    nextDay.setDate(date.getDate() + 1);
    
    const startTime = date.getTime();
    const endTime = nextDay.getTime() - 1;
    
    // Truy vấn đơn hàng trong khoảng thời gian này
    const dailyStats = await orderModel.aggregate([
      { $match: { date: { $gte: startTime, $lte: endTime } } },
      { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: "$amount" } } }
    ]);
    
    // Định dạng ngày (dd/mm)
    const formattedDate = `${date.getDate()}/${date.getMonth() + 1}`;
    
    results.push({
      date: formattedDate,
      orders: dailyStats[0]?.orders || 0,
      revenue: dailyStats[0]?.revenue || 0
    });
  }
  
  // Đảo ngược mảng để hiển thị từ xa nhất đến gần nhất
  return results.reverse();
}
