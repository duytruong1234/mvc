import mongoose from 'mongoose';
import './config/mongodb.js';
import orderModel from './models/orderModel.js';
import shipperModel from './models/shipperModel.js';

async function testShipperPopulation() {
    try {
        console.log('🔍 Testing shipper population issue...');
        
        // Find a shipper from database
        const shipper = await shipperModel.findOne({ name: 'vân' });
        
        if (!shipper) {
            console.log('❌ Shipper "vân" not found');
            return;
        }
        
        console.log('🚚 Found shipper:');
        console.log('- ID:', shipper._id);
        console.log('- Name:', shipper.name);
        console.log('- Phone:', shipper.phone);
        console.log('- Status:', shipper.status);
        
        // Find a test order
        const order = await orderModel.findOne({ 
            status: { $in: ['Delivered', 'Shipped', 'Order Placed'] }
        });
        
        if (!order) {
            console.log('❌ No test order found');
            return;
        }
        
        console.log('\n📦 Testing with order:', order._id);
        console.log('Current status:', order.status);
        
        // Simulate shipper assignment
        console.log('\n🔄 Assigning shipper to order...');
        order.assignedShipper = shipper._id;
        
        if (!order.shippingInfo) {
            order.shippingInfo = {};
        }
        order.shippingInfo.shipperId = shipper._id;
        order.shippingInfo.assignedAt = new Date();
        order.shippingInfo.deliveryStatus = 'assigned';
        
        await order.save();
        console.log('✅ Order saved with shipper assignment');
        
        // Test different populate methods
        console.log('\n🔍 Testing populate methods...');
        
        // Method 1: Direct populate
        console.log('\n--- Method 1: Direct populate ---');
        const order1 = await orderModel.findById(order._id)
            .populate('assignedShipper', 'name phone')
            .populate('shippingInfo.shipperId', 'name phone');
        
        console.log('assignedShipper populated:', order1.populated('assignedShipper') ? 'yes' : 'no');
        console.log('shippingInfo.shipperId populated:', order1.populated('shippingInfo.shipperId') ? 'yes' : 'no');
        
        if (order1.populated('assignedShipper')) {
            const assignedData = order1.populated('assignedShipper');
            console.log('assignedShipper data:', {name: assignedData.name, phone: assignedData.phone});
        }
        
        if (order1.populated('shippingInfo.shipperId')) {
            const shippingData = order1.populated('shippingInfo.shipperId');
            console.log('shippingInfo shipper data:', {name: shippingData.name, phone: shippingData.phone});
        }
        
        // Method 2: Manual populate
        console.log('\n--- Method 2: Manual populate ---');
        const order2 = await orderModel.findById(order._id);
        
        if (order2.assignedShipper) {
            await order2.populate('assignedShipper', 'name phone');
            console.log('Manual assignedShipper populated:', order2.populated('assignedShipper') ? 'yes' : 'no');
        }
        
        if (order2.shippingInfo?.shipperId) {
            await order2.populate('shippingInfo.shipperId', 'name phone');
            console.log('Manual shippingInfo.shipperId populated:', order2.populated('shippingInfo.shipperId') ? 'yes' : 'no');
        }
        
        // Test getTrackingData
        console.log('\n🎯 Testing getTrackingData...');
        const trackingData = order2.getTrackingData();
        
        console.log('\n📄 Final result:');
        console.log('Has shipper:', !!trackingData.shipper);
        if (trackingData.shipper) {
            console.log('Shipper name:', trackingData.shipper.name);
            console.log('Shipper phone:', trackingData.shipper.phone);
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        process.exit(0);
    }
}

mongoose.connection.once('open', testShipperPopulation);