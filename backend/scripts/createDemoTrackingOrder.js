import mongoose from 'mongoose';
import orderModel from '../models/orderModel.js';
import shipperModel from '../models/shipperModel.js';
import dotenv from 'dotenv';

dotenv.config();

const createDemoTrackingOrder = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Create a demo order with full tracking data
        const demoOrder = new orderModel({
            userId: 'demo_user_123',
            items: [{
                _id: '66d123456789abcd12345678',
                name: 'Demo Product',
                price: 299000,
                quantity: 1,
                size: 'M',
                image: ['/placeholder-image.jpg']
            }],
            amount: 319000,
            originalAmount: 319000,
            finalAmount: 319000,
            address: {
                firstName: 'Nguyễn',
                lastName: 'Văn Demo',
                street: '123 Nguyễn Huệ',
                city: 'TP. Hồ Chí Minh',
                state: 'Hồ Chí Minh',
                zipcode: '70000',
                phone: '0909123456'
            },
            paymentMethod: 'COD',
            payment: false,
            status: 'Đang giao hàng',
            date: Date.now(),
            
            // Full shipping info with tracking
            shippingInfo: {
                shipperId: null, // Will be set below
                assignedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
                estimatedDeliveryTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
                deliveryStatus: 'in_transit',
                
                trackingNumber: `TN${Date.now()}${Math.floor(Math.random() * 1000)}`,
                
                // Rich tracking timeline
                trackingTimeline: [
                    {
                        status: 'Đã xác nhận',
                        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
                        notes: 'Đơn hàng đã được xác nhận và chuẩn bị hàng'
                    },
                    {
                        status: 'Đã đóng gói',
                        timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000),
                        location: {
                            latitude: 10.7769,
                            longitude: 106.7009,
                            address: 'Kho hàng chính - Quận 1, TP.HCM'
                        },
                        notes: 'Sản phẩm đã được đóng gói cẩn thận'
                    },
                    {
                        status: 'Shipper đã nhận hàng',
                        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
                        location: {
                            latitude: 10.7769,
                            longitude: 106.7009,
                            address: 'Kho hàng chính - Quần 1, TP.HCM'
                        },
                        notes: 'Shipper đã nhận hàng và bắt đầu giao hàng'
                    },
                    {
                        status: 'Đang trên đường giao',
                        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
                        location: {
                            latitude: 10.7731,
                            longitude: 106.6978,
                            address: 'Đang di chuyển trên đường Lê Lợi'
                        },
                        notes: 'Đang di chuyển đến địa chỉ khách hàng'
                    },
                    {
                        status: 'Gần đến nơi',
                        timestamp: new Date(Date.now() - 30 * 60 * 1000),
                        location: {
                            latitude: 10.7700,
                            longitude: 106.6950,
                            address: 'Gần địa chỉ giao hàng - đường Nguyễn Huệ'
                        },
                        notes: 'Dự kiến đến nơi trong 15-20 phút'
                    }
                ],
                
                // Current shipper location (moving towards delivery)
                currentShipperLocation: {
                    latitude: 10.7695 + (Math.random() - 0.5) * 0.001,
                    longitude: 106.6945 + (Math.random() - 0.5) * 0.001,
                    lastUpdated: new Date(Date.now() - 5 * 60 * 1000),
                    accuracy: 8
                }
            }
        });

        const savedOrder = await demoOrder.save();
        console.log('✅ Created demo tracking order:', savedOrder._id);

        // Create demo shipper if doesn't exist
        let demoShipper = await shipperModel.findOne({ name: 'Demo Shipper' });
        if (!demoShipper) {
            demoShipper = new shipperModel({
                name: 'Demo Shipper',
                email: 'demo.shipper@example.com',
                phone: '0909876543',
                password: 'hashed_password_here',
                address: 'TP. Hồ Chí Minh',
                status: 'đang giao',
                currentOrder: savedOrder._id
            });
            await demoShipper.save();
            console.log('✅ Created demo shipper:', demoShipper._id);
        }

        // Update order with shipper ID
        savedOrder.shippingInfo.shipperId = demoShipper._id;
        await savedOrder.save();

        console.log('\n🎉 Demo tracking order created successfully!');
        console.log('📋 Order Details:');
        console.log(`   Order ID: ${savedOrder._id}`);
        console.log(`   Tracking Number: ${savedOrder.shippingInfo.trackingNumber}`);
        console.log(`   Status: ${savedOrder.status}`);
        console.log(`   Shipper: ${demoShipper.name}`);
        console.log(`   Timeline Events: ${savedOrder.shippingInfo.trackingTimeline.length}`);
        console.log(`   Current Location: ${savedOrder.shippingInfo.currentShipperLocation.latitude.toFixed(6)}, ${savedOrder.shippingInfo.currentShipperLocation.longitude.toFixed(6)}`);
        
        console.log('\n🧪 Test Instructions:');
        console.log('1. Go to frontend My Orders page');
        console.log('2. Find the demo order');
        console.log('3. Click "Track Order" button');
        console.log('4. Verify timeline and map display');
        console.log(`5. Test API: GET /api/orders/${savedOrder._id}/track`);

        return savedOrder._id;

    } catch (error) {
        console.error('❌ Error creating demo order:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

// Run the script
createDemoTrackingOrder();