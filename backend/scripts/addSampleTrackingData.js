import mongoose from 'mongoose';
import orderModel from '../models/orderModel.js';
import shipperModel from '../models/shipperModel.js';
import dotenv from 'dotenv';

dotenv.config();

const addSampleTrackingData = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find recent orders that don't have tracking data
        const orders = await orderModel.find({
            'shippingInfo.trackingTimeline': { $size: 0 }
        }).limit(5);

        if (orders.length === 0) {
            console.log('No orders found without tracking data');
            return;
        }

        // Find available shippers
        const shippers = await shipperModel.find({}).limit(3);

        for (let i = 0; i < orders.length; i++) {
            const order = orders[i];
            const shipper = shippers[i % shippers.length];

            console.log(`Adding tracking data for order ${order._id}`);

            // Assign shipper to order
            order.shippingInfo = order.shippingInfo || {};
            order.shippingInfo.shipperId = shipper._id;
            order.shippingInfo.estimatedDeliveryTime = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
            order.shippingInfo.deliveryStatus = 'in_transit';

            // Add tracking timeline
            const sampleTimeline = [
                {
                    status: 'Đã xác nhận',
                    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
                    notes: 'Đơn hàng đã được xác nhận và chuẩn bị'
                },
                {
                    status: 'Đã lấy hàng',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                    location: {
                        latitude: 10.77205 + (Math.random() - 0.5) * 0.01,
                        longitude: 106.69583 + (Math.random() - 0.5) * 0.01,
                        address: 'Kho hàng chính - Quận 1, TP.HCM'
                    },
                    notes: 'Shipper đã nhận hàng từ kho'
                },
                {
                    status: 'Đang giao hàng',
                    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
                    location: {
                        latitude: 10.77205 + (Math.random() - 0.5) * 0.02,
                        longitude: 106.69583 + (Math.random() - 0.5) * 0.02,
                        address: 'Đang trên đường giao hàng'
                    },
                    notes: 'Đang di chuyển đến địa chỉ giao hàng'
                }
            ];

            order.shippingInfo.trackingTimeline = sampleTimeline;

            // Add current shipper location
            order.shippingInfo.currentShipperLocation = {
                latitude: 10.77205 + (Math.random() - 0.5) * 0.02,
                longitude: 106.69583 + (Math.random() - 0.5) * 0.02,
                lastUpdated: new Date(),
                accuracy: 5
            };

            // Update order status
            order.status = 'Đang giao hàng';

            await order.save();
            console.log(`✅ Added tracking data for order ${order._id}`);
        }

        console.log(`\n🎉 Successfully added tracking data for ${orders.length} orders`);

    } catch (error) {
        console.error('❌ Error adding sample tracking data:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

// Run the script
addSampleTrackingData();