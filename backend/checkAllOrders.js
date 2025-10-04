import mongoose from 'mongoose';
import orderModel from './models/orderModel.js';

mongoose.connect('mongodb://127.0.0.1:27017/ecommerce')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Thống kê tất cả phương thức thanh toán
    const paymentMethods = await orderModel.aggregate([
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          paidCount: { 
            $sum: { 
              $cond: [{ $eq: ['$payment', true] }, 1, 0] 
            }
          },
          unpaidCount: { 
            $sum: { 
              $cond: [{ $eq: ['$payment', false] }, 1, 0] 
            }
          }
        }
      },
      { $sort: { count: -1 } }
    ]);
    
    console.log('📊 Payment Methods Statistics:');
    paymentMethods.forEach(method => {
      console.log(`${method._id}: ${method.count} orders (${method.paidCount} paid, ${method.unpaidCount} unpaid)`);
    });
    
    // Lấy 5 đơn hàng gần nhất
    const recentOrders = await orderModel.find({})
      .sort({ date: -1 })
      .limit(5);
    
    console.log('\n📋 Recent Orders:');
    recentOrders.forEach(order => {
      console.log(`- ${order._id.toString().slice(-8)}: ${order.paymentMethod} | Payment=${order.payment} | Status=${order.status}`);
    });
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });