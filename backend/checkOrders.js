import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function checkOrders() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');

    const Order = mongoose.model('Order', new mongoose.Schema({
      userId: String,
      items: Array,
      amount: Number,
      address: Object,
      status: String,
      date: Date
    }));

    const orders = await Order.find({}).sort({ date: -1 }).limit(5);
    console.log('Found', orders.length, 'orders');
    if (orders.length > 0) {
      console.log('Sample order:', {
        _id: orders[0]._id,
        status: orders[0].status,
        amount: orders[0].amount,
        date: orders[0].date,
        address: orders[0].address,
        itemsCount: orders[0].items?.length || 0
      });
    } else {
      console.log('No orders found in database');
    }
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkOrders();