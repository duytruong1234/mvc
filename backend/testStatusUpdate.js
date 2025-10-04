import mongoose from 'mongoose';
import './config/mongodb.js';
import orderModel from './models/orderModel.js';

async function testStatusUpdate() {
    try {
        console.log('🔍 Testing status update and timeline generation...');
        
        // Find order with ID 7680b67b
        const orderId = '67680b67b'; // Partial ID from image
        const orders = await orderModel.find({ 
            _id: { $regex: orderId }
        }).limit(1);
        
        let testOrder = orders[0];
        
        if (!testOrder) {
            console.log('❌ Order not found with partial ID:', orderId);
            console.log('Finding any order to test...');
            testOrder = await orderModel.findOne({ status: { $in: ['Order Placed', 'Shipped'] } });
        }
        
        if (!testOrder) {
            console.log('❌ No test order found');
            return;
        }
        
        console.log('📦 Testing with order:', testOrder._id);
        console.log('📊 Current status:', testOrder.status);
        console.log('📝 Current timeline entries:', testOrder.shippingInfo?.trackingTimeline?.length || 0);
        
        // Print current timeline
        if (testOrder.shippingInfo?.trackingTimeline?.length > 0) {
            console.log('📋 Current timeline:');
            testOrder.shippingInfo.trackingTimeline.forEach((entry, index) => {
                console.log(`  ${index + 1}. ${entry.status} - ${entry.notes} (${entry.timestamp})`);
            });
        }
        
        // Test status change to Shipped
        console.log('\n🔄 Changing status to "Shipped"...');
        testOrder.status = 'Shipped';
        await testOrder.save();
        
        // Reload with population
        const updatedOrder = await orderModel.findById(testOrder._id)
            .populate('shippingInfo.shipperId', 'name phone')
            .populate('assignedShipper', 'name phone');
        
        console.log('\n✅ After update:');
        console.log('📊 New status:', updatedOrder.status);
        console.log('📝 Timeline entries:', updatedOrder.shippingInfo?.trackingTimeline?.length || 0);
        
        if (updatedOrder.shippingInfo?.trackingTimeline?.length > 0) {
            console.log('📋 Updated timeline:');
            updatedOrder.shippingInfo.trackingTimeline.forEach((entry, index) => {
                console.log(`  ${index + 1}. ${entry.status} - ${entry.notes} (${entry.timestamp})`);
            });
        }
        
        // Test getTrackingData method
        console.log('\n🎯 Testing getTrackingData method...');
        const trackingData = updatedOrder.getTrackingData();
        console.log('📄 Tracking data:', {
            orderId: trackingData.orderId.toString(),
            status: trackingData.status,
            timelineEntries: trackingData.timeline.length,
            hasShipper: !!trackingData.shipper,
            shipperName: trackingData.shipper?.name || 'No shipper',
            trackingNumber: trackingData.trackingNumber
        });
        
        if (trackingData.timeline.length > 0) {
            console.log('📋 Timeline from getTrackingData:');
            trackingData.timeline.forEach((entry, index) => {
                console.log(`  ${index + 1}. ${entry.status} - ${entry.notes}`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        process.exit(0);
    }
}

mongoose.connection.once('open', testStatusUpdate);