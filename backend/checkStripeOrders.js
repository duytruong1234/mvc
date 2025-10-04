import mongoose from 'mongoose';
import orderModel from './models/orderModel.js';

mongoose.connect('mongodb://127.0.0.1:27017/ecommerce', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Tìm tất cả đơn hàng Stripe
    const stripeOrders = await orderModel.find({ paymentMethod: 'Stripe' })
      .sort({ date: -1 })
      .limit(10);
    
    console.log('📊 Recent Stripe Orders:');
    stripeOrders.forEach(order => {
      console.log(`- Order ${order._id.toString().slice(-8)}: Payment=${order.payment}, Status=${order.status}, Date=${new Date(order.date).toISOString()}`);
    });
    
    // Thống kê tổng quan
    const totalStripe = await orderModel.countDocuments({ paymentMethod: 'Stripe' });
    const paidStripe = await orderModel.countDocuments({ paymentMethod: 'Stripe', payment: true });
    const unpaidStripe = await orderModel.countDocuments({ paymentMethod: 'Stripe', payment: false });
    
    console.log('\n📈 Stripe Payment Statistics:');
    console.log(`Total Stripe orders: ${totalStripe}`);
    console.log(`Paid Stripe orders: ${paidStripe}`);
    console.log(`Unpaid Stripe orders: ${unpaidStripe}`);
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });