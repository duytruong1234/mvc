import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function checkAssignedOrders() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
        
        const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));
        const orders = await Order.find({ 
            assignedShipper: { $exists: true, $ne: null } 
        });
        
        console.log('Đơn hàng đã gán:');
        orders.forEach(order => {
            console.log(`Order: ${order._id.toString()} -> Shipper: ${order.assignedShipper.toString()} -> Status: ${order.status}`);
        });
        
        // Cũng kiểm tra shipper có currentOrder
        const Shipper = mongoose.model('Shipper', new mongoose.Schema({}, { strict: false }));
        const shippersWithOrders = await Shipper.find({ 
            currentOrder: { $exists: true, $ne: null } 
        });
        
        console.log('\nShipper có currentOrder:');
        shippersWithOrders.forEach(shipper => {
            console.log(`Shipper: ${shipper._id.toString()} (${shipper.name}) -> CurrentOrder: ${shipper.currentOrder.toString()}`);
        });
        
    } catch (error) {
        console.error('Lỗi:', error);
    } finally {
        await mongoose.disconnect();
    }
}

checkAssignedOrders();