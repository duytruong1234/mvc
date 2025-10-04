import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const orderSchema = new mongoose.Schema({}, { strict: false });
const shipperSchema = new mongoose.Schema({}, { strict: false });

const Order = mongoose.model('Order', orderSchema);
const Shipper = mongoose.model('Shipper', shipperSchema);

async function assignOrdersToShipper() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
        
        const shipperId = '68c7d1d210374264fc269bf7'; // ID của shipper duytruong04hdt@gmail.com
        
        // Tìm shipper
        const shipper = await Shipper.findById(shipperId);
        if (!shipper) {
            console.log('Không tìm thấy shipper');
            return;
        }
        
        console.log('Shipper:', shipper.name, '-', shipper.email);
        
        // Tìm đơn hàng chưa được gán
        const pendingOrders = await Order.find({ 
            $or: [
                { assignedShipper: { $exists: false } },
                { assignedShipper: null }
            ]
        }).limit(3);
        
        console.log('Tìm thấy', pendingOrders.length, 'đơn hàng chưa được gán');
        
        // Gán đơn hàng
        for (let order of pendingOrders) {
            order.assignedShipper = new mongoose.Types.ObjectId(shipperId);
            order.status = 'Được gán';
            await order.save();
            console.log('✅ Đã gán đơn hàng', order._id.toString(), 'cho shipper');
            console.log('   AssignedShipper:', order.assignedShipper.toString());
        }
        
        // Verify sau khi gán bằng nhiều cách
        console.log('=== VERIFY BẰNG NHIỀU CÁCH ===');
        const verifyOrders1 = await Order.find({ assignedShipper: new mongoose.Types.ObjectId(shipperId) });
        console.log('Verify 1 (ObjectId):', verifyOrders1.length);
        
        const verifyOrders2 = await Order.find({ assignedShipper: shipperId });
        console.log('Verify 2 (String):', verifyOrders2.length);
        
        const verifyOrders3 = await Order.find({ assignedShipper: { $exists: true, $ne: null } });
        console.log('Verify 3 (Có assignedShipper):', verifyOrders3.length);
        
        // In tất cả đơn hàng với assignedShipper để debug
        const allOrdersWithShipper = await Order.find({ assignedShipper: { $exists: true, $ne: null } });
        console.log('Tất cả đơn hàng có shipper:');
        allOrdersWithShipper.forEach(order => {
            console.log(`  Order: ${order._id} -> Shipper: ${order.assignedShipper}`);
        });
        
        // Cập nhật trạng thái shipper
        if (pendingOrders.length > 0) {
            shipper.status = 'đang giao';
            shipper.currentOrder = pendingOrders[0]._id;
            await shipper.save();
            console.log('✅ Đã cập nhật trạng thái shipper thành "đang giao"');
            console.log('✅ CurrentOrder:', pendingOrders[0]._id.toString());
        }
        
        console.log('Hoàn thành!');
        
    } catch (error) {
        console.error('Lỗi:', error);
    } finally {
        await mongoose.disconnect();
    }
}

assignOrdersToShipper();