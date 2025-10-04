import mongoose from 'mongoose';
import './config/mongodb.js';
import orderModel from './models/orderModel.js';
import shipperModel from './models/shipperModel.js';

async function testShipperAssignment() {
    try {
        console.log('🔍 Testing shipper assignment and tracking...');
        
        // Find a test order
        const testOrder = await orderModel.findOne({ 
            status: { $in: ['Order Placed', 'Đang giao hàng', 'Shipped'] }
        });
        
        if (!testOrder) {
            console.log('❌ No test order found');
            return;
        }
        
        // Find a test shipper
        const testShipper = await shipperModel.findOne({ status: 'rảnh' });
        
        if (!testShipper) {
            console.log('❌ No available shipper found');
            return;
        }
        
        console.log('📦 Test Order ID:', testOrder._id);
        console.log('🚚 Test Shipper:', testShipper.name, testShipper.phone);
        
        // Manually assign shipper (simulate admin action)
        console.log('\n🔄 Assigning shipper to order...');
        
        testOrder.assignedShipper = testShipper._id;
        if (!testOrder.shippingInfo) {
            testOrder.shippingInfo = {};
        }
        testOrder.shippingInfo.shipperId = testShipper._id;
        testOrder.shippingInfo.assignedAt = new Date();
        testOrder.shippingInfo.deliveryStatus = 'assigned';
        testOrder.status = 'Shipped'; // Change to Shipped to trigger timeline
        
        await testOrder.save();
        
        console.log('✅ Order updated with shipper assignment');
        
        // Now test tracking data retrieval with population
        console.log('\n🔍 Testing tracking data retrieval...');
        
        const populatedOrder = await orderModel.findById(testOrder._id)
            .populate('shippingInfo.shipperId', 'name phone')
            .populate('assignedShipper', 'name phone');
        
        console.log('📊 Order data after population:');
        console.log('- assignedShipper populated:', populatedOrder.populated('assignedShipper') ? 'yes' : 'no');
        console.log('- shippingInfo.shipperId populated:', populatedOrder.populated('shippingInfo.shipperId') ? 'yes' : 'no');
        
        if (populatedOrder.populated('assignedShipper')) {
            const assignedShipperData = populatedOrder.populated('assignedShipper');
            console.log('- assignedShipper name:', assignedShipperData.name);
            console.log('- assignedShipper phone:', assignedShipperData.phone);
        }
        
        if (populatedOrder.populated('shippingInfo.shipperId')) {
            const shippingShipperData = populatedOrder.populated('shippingInfo.shipperId');
            console.log('- shippingInfo shipper name:', shippingShipperData.name);
            console.log('- shippingInfo shipper phone:', shippingShipperData.phone);
        }
        
        // Test getTrackingData method
        console.log('\n🎯 Testing getTrackingData method...');
        const trackingData = populatedOrder.getTrackingData();
        
        console.log('📄 Final tracking data:');
        console.log('- Order ID:', trackingData.orderId.toString());
        console.log('- Status:', trackingData.status);
        console.log('- Timeline entries:', trackingData.timeline.length);
        console.log('- Has shipper:', !!trackingData.shipper);
        
        if (trackingData.shipper) {
            console.log('- Shipper name:', trackingData.shipper.name);
            console.log('- Shipper phone:', trackingData.shipper.phone);
        } else {
            console.log('❌ No shipper in tracking data!');
        }
        
        if (trackingData.timeline.length > 0) {
            console.log('\n📋 Timeline entries:');
            trackingData.timeline.forEach((entry, index) => {
                console.log(`  ${index + 1}. ${entry.status} - ${entry.notes} (${entry.timestamp})`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        process.exit(0);
    }
}

mongoose.connection.once('open', testShipperAssignment);