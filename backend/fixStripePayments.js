import dotenv from 'dotenv';
import mongoose from 'mongoose';
import orderModel from './models/orderModel.js';

// Load environment variables
dotenv.config();

// Kết nối database
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Database connected successfully');
    } catch (error) {
        console.error('❌ Database connection failed:', error);
        process.exit(1);
    }
};

const fixStripePayments = async () => {
    await connectDB();
    
    try {
        console.log('🔍 Checking Stripe orders with payment issues...');
        
        // Tìm tất cả đơn hàng Stripe
        const stripeOrders = await orderModel.find({ 
            paymentMethod: 'Stripe'
        }).sort({ date: -1 });
        
        console.log(`Found ${stripeOrders.length} Stripe orders`);
        
        if (stripeOrders.length === 0) {
            console.log('❌ No Stripe orders found');
            return;
        }
        
        console.log('\n📊 Stripe Orders Analysis:');
        console.log('='.repeat(50));
        
        let unpaidCount = 0;
        let paidCount = 0;
        
        stripeOrders.forEach((order, index) => {
            const status = order.payment ? '✅ PAID' : '❌ UNPAID';
            const dateStr = new Date(order.date).toLocaleString('vi-VN');
            
            console.log(`${index + 1}. Order ${order._id.toString().slice(-6)} - ${status}`);
            console.log(`   Date: ${dateStr}`);
            console.log(`   Amount: ${order.amount.toLocaleString('vi-VN')} VND`);
            console.log(`   Status: ${order.status}`);
            console.log(`   User: ${order.userId}`);
            console.log('');
            
            if (order.payment) {
                paidCount++;
            } else {
                unpaidCount++;
            }
        });
        
        console.log('📈 Summary:');
        console.log(`✅ Paid orders: ${paidCount}`);
        console.log(`❌ Unpaid orders: ${unpaidCount}`);
        
        // Nếu có đơn hàng chưa thanh toán, hỏi có muốn sửa không
        if (unpaidCount > 0) {
            console.log('\n⚠️  Found unpaid Stripe orders!');
            console.log('💡 These orders were likely paid but verification failed.');
            console.log('🔧 You can manually verify them by:');
            console.log('1. Check Stripe dashboard for successful payments');
            console.log('2. Use fixSpecificOrder function below');
            
            // Hiển thị các đơn hàng chưa thanh toán gần đây
            const recentUnpaidOrders = stripeOrders
                .filter(order => !order.payment)
                .slice(0, 3);
                
            console.log('\n🔍 Recent unpaid orders:');
            recentUnpaidOrders.forEach(order => {
                console.log(`- Order ID: ${order._id}`);
                console.log(`  Date: ${new Date(order.date).toLocaleString('vi-VN')}`);
                console.log(`  Amount: ${order.amount.toLocaleString('vi-VN')} VND`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error checking Stripe payments:', error);
    } finally {
        mongoose.connection.close();
    }
};

// Function để sửa một đơn hàng cụ thể
const fixSpecificOrder = async (orderId) => {
    await connectDB();
    
    try {
        console.log(`🔧 Fixing order ${orderId}...`);
        
        const order = await orderModel.findById(orderId);
        if (!order) {
            console.log('❌ Order not found');
            return;
        }
        
        if (order.paymentMethod !== 'Stripe') {
            console.log('❌ Not a Stripe order');
            return;
        }
        
        if (order.payment) {
            console.log('✅ Order already marked as paid');
            return;
        }
        
        // Cập nhật payment status
        const updated = await orderModel.findByIdAndUpdate(
            orderId,
            {
                payment: true,
                status: 'Order Placed'
            },
            { new: true }
        );
        
        console.log('✅ Order payment status updated successfully');
        console.log('Updated order:', {
            id: updated._id,
            payment: updated.payment,
            status: updated.status,
            amount: updated.amount
        });
        
    } catch (error) {
        console.error('❌ Error fixing order:', error);
    } finally {
        mongoose.connection.close();
    }
};

// Chạy script
if (process.argv[2] === 'fix' && process.argv[3]) {
    // node fixStripePayments.js fix ORDER_ID
    fixSpecificOrder(process.argv[3]);
} else {
    // node fixStripePayments.js
    fixStripePayments();
}

export { fixSpecificOrder };