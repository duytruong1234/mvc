import mongoose from 'mongoose';
import './config/mongodb.js';
import orderModel from './models/orderModel.js';

async function testTimelineUpdate() {
    try {
        console.log('🔍 Testing timeline update...');
        
        // Find an order to test (preferably Order Placed)
        const testOrder = await orderModel.findOne({ 
            status: { $in: ['Order Placed', 'Packing'] },
            'shippingInfo.trackingTimeline': { $exists: true }
        });
        
        if (!testOrder) {
            console.log('❌ No test order found');
            return;
        }
        
        console.log('📦 Found order:', testOrder._id);
        console.log('📊 Current status:', testOrder.status);
        console.log('📝 Current timeline entries:', testOrder.shippingInfo?.trackingTimeline?.length || 0);
        
        // Print current timeline
        if (testOrder.shippingInfo?.trackingTimeline) {
            testOrder.shippingInfo.trackingTimeline.forEach((entry, index) => {
                console.log(`  ${index + 1}. ${entry.status} - ${entry.notes}`);
            });
        }
        
        // Test changing status to trigger middleware
        console.log('\n🔄 Changing status to "Đang giao hàng"...');
        testOrder.status = 'Đang giao hàng';
        
        // Ensure shippingInfo exists and has shipperId
        if (!testOrder.shippingInfo) {
            testOrder.shippingInfo = {};
        }
        testOrder.shippingInfo.shipperId = new mongoose.Types.ObjectId(); // Fake shipper ID for test
        
        await testOrder.save();
        
        // Reload and check
        const updatedOrder = await orderModel.findById(testOrder._id);
        console.log('\n✅ After update:');
        console.log('📊 New status:', updatedOrder.status);
        console.log('📝 Timeline entries:', updatedOrder.shippingInfo?.trackingTimeline?.length || 0);
        
        if (updatedOrder.shippingInfo?.trackingTimeline) {
            updatedOrder.shippingInfo.trackingTimeline.forEach((entry, index) => {
                console.log(`  ${index + 1}. ${entry.status} - ${entry.notes} (${entry.timestamp})`);
            });
        }
        
        // Test getTrackingData method
        console.log('\n🎯 Testing getTrackingData method...');
        const trackingData = updatedOrder.getTrackingData();
        console.log('📄 Tracking data:', {
            orderId: trackingData.orderId,
            status: trackingData.status,
            timelineEntries: trackingData.timeline.length,
            hasShipper: !!trackingData.shipper,
            trackingNumber: trackingData.trackingNumber
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        process.exit(0);
    }
}

mongoose.connection.once('open', testTimelineUpdate);