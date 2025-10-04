import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

// Import models
import orderModel from './models/orderModel.js';
import shipperModel from './models/shipperModel.js';

async function assignOrdersToShipper() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
        
        const shipperId = '68c7d1d210374264fc269bf7'; // ID của shipper duytruong04hdt@gmail.com
        
        // Tìm shipper
        const shipper = await shipperModel.findById(shipperId);
        if (!shipper) {
            console.log('Không tìm thấy shipper');
            return;
        }
        
        console.log('Shipper:', shipper.name, '-', shipper.email);
        
        // Tìm đơn hàng chưa được gán (sử dụng model đúng)
        const pendingOrders = await orderModel.find({ 
            assignedShipper: null,
            status: { $ne: 'Đã giao' }
        }).limit(3);
        
        console.log('Tìm thấy', pendingOrders.length, 'đơn hàng chưa được gán');
        
        // Gán đơn hàng sử dụng updateOne để đảm bảo lưu đúng
        for (let order of pendingOrders) {
            const result = await orderModel.updateOne(
                { _id: order._id },
                { 
                    assignedShipper: new mongoose.Types.ObjectId(shipperId),
                    status: 'Được gán'
                }
            );
            console.log('✅ Đã gán đơn hàng', order._id.toString(), '- Modified count:', result.modifiedCount);
        }
        
        // Verify sau khi gán
        const verifyOrders = await orderModel.find({ 
            assignedShipper: new mongoose.Types.ObjectId(shipperId) 
        });
        console.log('✅ Verify: Có', verifyOrders.length, 'đơn hàng được gán cho shipper');
        
        // Cập nhật trạng thái shipper
        if (pendingOrders.length > 0 && verifyOrders.length > 0) {
            const updateShipperResult = await shipperModel.updateOne(
                { _id: shipperId },
                {
                    status: 'đang giao',
                    currentOrder: verifyOrders[0]._id
                }
            );
            console.log('✅ Đã cập nhật shipper - Modified count:', updateShipperResult.modifiedCount);
        }
        
        console.log('Hoàn thành!');
        
    } catch (error) {
        console.error('Lỗi:', error);
    } finally {
        await mongoose.disconnect();
    }
}

assignOrdersToShipper();