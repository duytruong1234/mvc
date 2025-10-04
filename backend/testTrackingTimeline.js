import mongoose from 'mongoose';
import './config/mongodb.js';
import orderModel from './models/orderModel.js';

async function testTrackingTimeline() {
    try {
        console.log('Đang kết nối database...');
        
        // Tìm một order để test
        const testOrder = await orderModel.findOne({ status: { $in: ['Order Placed', 'Packing'] } });
        
        if (!testOrder) {
            console.log('Không tìm thấy order để test. Tạo order mới...');
            
            const newOrder = new orderModel({
                userId: '676a9b72dd9f8e90b2dd5c57',
                items: [
                    {
                        _id: '676dc83b6c3e6c8e98b38d3a',
                        name: 'Safety Helmet',
                        category: 'Safety Equipment',
                        price: 500000,
                        image: ['/placeholder-image.svg'],
                        size: 'Standard',
                        quantity: 1
                    }
                ],
                amount: 500000,
                address: {
                    firstName: 'Nguyễn',
                    lastName: 'Văn A',
                    email: 'test@example.com',
                    street: '123 Đường Test',
                    city: 'TP.HCM',
                    state: 'Hồ Chí Minh',
                    zipcode: '70000',
                    country: 'Vietnam',
                    phone: '0912345678'
                },
                status: 'Order Placed',
                paymentMethod: 'Stripe',
                payment: true,
                date: Date.now(),
                originalAmount: 500000,
                finalAmount: 500000
            });
            
            await newOrder.save();
            console.log('Order mới đã được tạo:', newOrder._id);
            
            // Test progression through statuses
            console.log('\n=== TESTING STATUS PROGRESSION ===');
            
            // Change to Packing
            console.log('\n1. Chuyển status thành "Packing"...');
            newOrder.status = 'Packing';
            await newOrder.save();
            
            const afterPacking = await orderModel.findById(newOrder._id);
            console.log('Timeline after Packing:', afterPacking.shippingInfo?.trackingTimeline?.length || 0, 'entries');
            afterPacking.shippingInfo?.trackingTimeline?.forEach((item, index) => {
                console.log(`  ${index + 1}. ${item.status} - ${item.notes} (${item.timestamp})`);
            });
            
            // Change to Shipped
            console.log('\n2. Chuyển status thành "Shipped"...');
            newOrder.status = 'Shipped';
            await newOrder.save();
            
            const afterShipped = await orderModel.findById(newOrder._id);
            console.log('Timeline after Shipped:', afterShipped.shippingInfo?.trackingTimeline?.length || 0, 'entries');
            afterShipped.shippingInfo?.trackingTimeline?.forEach((item, index) => {
                console.log(`  ${index + 1}. ${item.status} - ${item.notes} (${item.timestamp})`);
            });
            
            // Test getTrackingData method
            console.log('\n3. Test getTrackingData method...');
            const trackingData = afterShipped.getTrackingData();
            console.log('Tracking Data:');
            console.log('- Order ID:', trackingData.orderId);
            console.log('- Status:', trackingData.status);
            console.log('- Tracking Number:', trackingData.trackingNumber);
            console.log('- Timeline entries:', trackingData.timeline.length);
            console.log('- Shipper info:', trackingData.shipper ? 'Available' : 'Sample data');
            
            trackingData.timeline.forEach((item, index) => {
                console.log(`  ${index + 1}. ${item.status} - ${item.notes}`);
                if (item.location?.address) {
                    console.log(`     📍 ${item.location.address}`);
                }
            });
            
        } else {
            console.log('Tìm thấy order:', testOrder._id, 'Status:', testOrder.status);
            
            // Update to Shipped to trigger middleware
            console.log('Cập nhật status thành "Shipped"...');
            testOrder.status = 'Shipped';
            await testOrder.save();
            
            // Reload and check
            const updatedOrder = await orderModel.findById(testOrder._id);
            console.log('Timeline entries:', updatedOrder.shippingInfo?.trackingTimeline?.length || 0);
            
            // Test getTrackingData
            const trackingData = updatedOrder.getTrackingData();
            console.log('Tracking timeline:', trackingData.timeline.length, 'entries');
            trackingData.timeline.forEach((item, index) => {
                console.log(`${index + 1}. ${item.status} - ${item.notes}`);
            });
        }
        
    } catch (error) {
        console.error('Lỗi:', error);
    } finally {
        process.exit(0);
    }
}

mongoose.connection.once('open', testTrackingTimeline);