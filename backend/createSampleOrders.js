import mongoose from 'mongoose';
import orderModel from './models/orderModel.js';

mongoose.connect('mongodb://127.0.0.1:27017/ecommerce')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Tạo đơn hàng COD mẫu
    const codOrder = new orderModel({
      userId: 'user123',
      items: [
        {
          _id: 'product1',
          name: 'Test Product 1',
          price: 100000,
          quantity: 2,
          size: 'M'
        }
      ],
      amount: 200000,
      originalAmount: 200000,
      finalAmount: 200000,
      address: {
        firstName: 'Nguyen',
        lastName: 'Van A',
        street: '123 Test Street',
        city: 'Ho Chi Minh',
        state: 'Ho Chi Minh',
        country: 'Vietnam',
        zipcode: '70000',
        phone: '0123456789'
      },
      paymentMethod: 'COD',
      payment: false,
      status: 'Order Placed',
      date: Date.now()
    });
    
    // Tạo đơn hàng Stripe đã thanh toán mẫu
    const stripeOrderPaid = new orderModel({
      userId: 'user123',
      items: [
        {
          _id: 'product2',
          name: 'Test Product 2',
          price: 150000,
          quantity: 1,
          size: 'L'
        }
      ],
      amount: 150000,
      originalAmount: 150000,
      finalAmount: 150000,
      address: {
        firstName: 'Tran',
        lastName: 'Thi B',
        street: '456 Test Avenue',
        city: 'Ha Noi',
        state: 'Ha Noi',
        country: 'Vietnam',
        zipcode: '10000',
        phone: '0987654321'
      },
      paymentMethod: 'Stripe',
      payment: true,
      status: 'Order Placed',
      date: Date.now()
    });
    
    // Tạo đơn hàng Stripe chưa thanh toán mẫu
    const stripeOrderUnpaid = new orderModel({
      userId: 'user456',
      items: [
        {
          _id: 'product3',
          name: 'Test Product 3',
          price: 300000,
          quantity: 1,
          size: 'XL'
        }
      ],
      amount: 300000,
      originalAmount: 300000,
      finalAmount: 300000,
      address: {
        firstName: 'Le',
        lastName: 'Van C',
        street: '789 Test Road',
        city: 'Da Nang',
        state: 'Da Nang',
        country: 'Vietnam',
        zipcode: '50000',
        phone: '0123987654'
      },
      paymentMethod: 'Stripe',
      payment: false,
      status: 'pending',
      date: Date.now()
    });
    
    await codOrder.save();
    await stripeOrderPaid.save();
    await stripeOrderUnpaid.save();
    
    console.log('✅ Created sample orders:');
    console.log(`- COD Order: ${codOrder._id} (payment: ${codOrder.payment})`);
    console.log(`- Stripe Paid: ${stripeOrderPaid._id} (payment: ${stripeOrderPaid.payment})`);
    console.log(`- Stripe Unpaid: ${stripeOrderUnpaid._id} (payment: ${stripeOrderUnpaid.payment})`);
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });