import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import couponModel from "../models/couponModel.js";
import shipperModel from "../models/shipperModel.js";
import Stripe from 'stripe';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
// ⬇️ MỚI
import { emitStats } from './orderStatsController.js';
import { checkAndReduceStock, restoreStock } from '../utils/stockManager.js';

// Helper function to get current price (considering sale)
const getCurrentPrice = (product) => {
    if (!product.onSale || !product.salePrice || product.salePrice >= product.price) {
        return product.price;
    }
    
    // Check if sale is currently active
    const now = new Date();
    const saleActive = (!product.saleStartDate || now >= product.saleStartDate) && 
                      (!product.saleEndDate || now <= product.saleEndDate);
    
    return saleActive ? product.salePrice : product.price;
};

dotenv.config();
console.log('STRIPE_SECRET_KEY:', process.env.STRIPE_SECRET_KEY);
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const currency ='usd'
const deliveryCharge = 10

// Helper function to convert VND to USD for Stripe (temporary)
const convertVNDToUSD = (vndAmount) => {
    const exchangeRate = 25000; // 1 USD = 25,000 VND (approximate)
    return Math.round((vndAmount / exchangeRate) * 100) / 100; // Round to 2 decimal places
};

// Placing orders using Stripe Method
const placeOrderStripe = async (req, res) => {
    try {
        const { userId, items, amount, address, originalAmount, appliedCoupon } = req.body;
        const { origin } = req.headers;

        // Calculate amounts for order
        const finalAmount = amount;
        const orderOriginalAmount = originalAmount || amount;
        const totalDiscountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;

        // Update items with correct prices from database
        const updatedItems = [];
        for (const item of items) {
            const productData = await productModel.findById(item._id);
            if (productData) {
                const currentPrice = getCurrentPrice(productData);
                const updatedItem = {
                    ...item,
                    price: currentPrice, // Use current price (sale price if applicable)
                    originalPrice: productData.price, // Keep original price for reference
                    onSale: productData.onSale,
                    salePrice: productData.salePrice,
                    discountPercentage: productData.discountPercentage,
                    image: productData.images?.[0] || productData.image || '/placeholder-product.png' // Add image
                };
                updatedItems.push(updatedItem);
            }
        }

        // Tạo order trước, chưa thanh toán
        const orderData = {
            userId,
            items: updatedItems, // Use updated items with correct prices
            address,
            amount: finalAmount,
            originalAmount: orderOriginalAmount,
            finalAmount: finalAmount,
            totalDiscountAmount,
            paymentMethod: "Stripe",
            payment: false,
            status: 'pending',
            date: Date.now()
        };

        // Add coupon info if applied
        if (appliedCoupon) {
            orderData.appliedCoupon = {
                couponId: appliedCoupon.couponId,
                code: appliedCoupon.code,
                discountType: appliedCoupon.discountType,
                discountAmount: appliedCoupon.discountAmount
            };
        }

        const newOrder = new orderModel(orderData);
        await newOrder.save();

        // Tạo line_items cho Stripe với giá chính xác từ database
        let line_items = [];
        for (const item of updatedItems) {
            line_items.push({
                price_data: {
                    currency,
                    product_data: { name: item.name },
                    unit_amount: Math.round(convertVNDToUSD(item.price) * 100), // Use updated price
                },
                quantity: item.quantity,
            });
        }

        // Nếu có phí giao hàng, thêm vào line_items
        if (amount && amount > 0) {
            // Calculate total product amount using updated prices
            const totalProduct = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const shippingFee = amount - totalProduct;
            if (shippingFee > 0) {
                line_items.push({
                    price_data: {
                        currency,
                        product_data: { name: "Shipping Fee" },
                        unit_amount: Math.round(convertVNDToUSD(shippingFee) * 100), // Convert VND to USD
                    },
                    quantity: 1,
                });
            }
        }

        // Tạo session Stripe
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items,
            mode: "payment",
            success_url: `${origin}/payment-success?success=true&orderId=${newOrder._id}`,
            cancel_url: `${origin}/orders?success=false&orderId=${newOrder._id}`,
        });

        // ⬇️ MỚI: Emit realtime + cập nhật thống kê
        const io = req.app.get('io');
        io.to('admins').emit('order:new', newOrder);
        await emitStats(io);

        res.json({
            success: true,
            url: session.url,
            orderId: newOrder._id
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// Unified function for placing orders with any payment method
const placeOrder = async (req, res) => {
    try {
        const { 
            userId, 
            items, 
            amount, 
            originalAmount,
            address, 
            paymentMethod = "COD",
            appliedCoupon
        } = req.body;

        console.log('🔍 Processing order with discounts:', {
            originalAmount,
            finalAmount: amount,
            appliedCoupon
        });

        // ✅ BƯỚC 1: Validate coupon if applied
        if (appliedCoupon) {
            const coupon = await couponModel.findById(appliedCoupon.couponId);
            if (!coupon || !coupon.isValid() || !coupon.canUserUse(userId)) {
                return res.json({
                    success: false,
                    message: 'Mã giảm giá không còn hợp lệ'
                });
            }
        }

        // ✅ BƯỚC 2: Kiểm tra và trừ kho trước khi tạo đơn hàng
        console.log('🔍 Checking stock for items:', JSON.stringify(items, null, 2));
        
        // Validate items array
        if (!items || !Array.isArray(items) || items.length === 0) {
            console.log('❌ Invalid items array');
            return res.json({
                success: false,
                message: 'Không có sản phẩm nào trong đơn hàng'
            });
        }

        // Validate từng item
        for (const item of items) {
            if (!item._id || !item.size || !item.quantity) {
                console.log('❌ Invalid item:', item);
                return res.json({
                    success: false,
                    message: `Thông tin sản phẩm không hợp lệ: ${item.name || 'Unknown'}`
                });
            }
        }

        const stockCheck = await checkAndReduceStock(items);
        
        if (!stockCheck.success) {
            console.log('❌ Stock check failed:', stockCheck.message);
            return res.json({
                success: false,
                message: stockCheck.message,
                insufficientItems: stockCheck.insufficientItems
            });
        }

        console.log('✅ Stock check passed, creating order...');

        // ✅ BƯỚC 3: Update items with correct prices from database
        const updatedItems = [];
        for (const item of items) {
            const productData = await productModel.findById(item._id);
            if (productData) {
                const currentPrice = getCurrentPrice(productData);
                const updatedItem = {
                    ...item,
                    price: currentPrice, // Use current price (sale price if applicable)
                    originalPrice: productData.price, // Keep original price for reference
                    onSale: productData.onSale,
                    salePrice: productData.salePrice,
                    discountPercentage: productData.discountPercentage,
                    image: productData.images?.[0] || productData.image || '/placeholder-product.png' // Add image
                };
                updatedItems.push(updatedItem);
            }
        }

        // ✅ BƯỚC 4: Calculate total discount amount
        const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
        const totalDiscountAmount = couponDiscount;

        // ✅ BƯỚC 5: Tạo đơn hàng sau khi đã trừ kho thành công
        const orderData = {
            userId,
            items: updatedItems, // Use updated items with correct prices
            amount, // Final amount after discounts
            originalAmount: originalAmount || amount, // Original amount before discounts
            finalAmount: amount, // Same as amount
            totalDiscountAmount,
            address,
            paymentMethod,
            payment: paymentMethod === "COD" ? false : true,
            status: 'Order Placed',       
            date: Date.now()
        };

        // Add coupon info if applied
        if (appliedCoupon) {
            orderData.appliedCoupon = {
                couponId: appliedCoupon.couponId,
                code: appliedCoupon.code,
                discountType: appliedCoupon.discountType,
                discountAmount: appliedCoupon.discountAmount
            };
        }

        const newOrder = new orderModel(orderData);
        await newOrder.save();

        // ✅ BƯỚC 6: Record coupon usage
        if (appliedCoupon) {
            const coupon = await couponModel.findById(appliedCoupon.couponId);
            coupon.usedBy.push({
                userId,
                usedAt: new Date(),
                orderAmount: originalAmount || amount,
                discountAmount: appliedCoupon.discountAmount
            });
            coupon.usedCount += 1;
            await coupon.save();
        }

        // ✅ BƯỚC 6: Clear user cart after successful order placement
        await userModel.findByIdAndUpdate(userId, { cartData: {} });
        console.log(`✅ Cart cleared for user ${userId} after placing order`);

        console.log(`✅ Order placed: ${paymentMethod} - Amount: ${amount} (Original: ${originalAmount}, Discount: ${totalDiscountAmount})`);

        // ✅ BƯỚC 4: Emit realtime + cập nhật thống kê
        const io = req.app.get('io');
        if (io) {
            io.to('admins').emit('order:new', newOrder);
            io.to('admins').emit('stock:updated', { 
                message: 'Tồn kho đã được cập nhật do có đơn hàng mới',
                orderId: newOrder._id
            });
            console.log('[placeOrder] Calling emitStats after new order:', newOrder._id);
            await emitStats(io);
        }

        res.json({
            success: true,
            message: `Đặt hàng thành công với phương thức ${paymentMethod}`,
            orderId: newOrder._id
        });

    } catch (error) {
        console.error('❌ Error in placeOrder:', error);
        res.json({ success: false, message: error.message });
    }
}

// All Orders data for Admin Panel
const allOrders = async (req, res) => {
    try {
        console.log('🔍 Admin requesting all orders...');
        const orders = await orderModel.find({}).sort({ date: -1 });
        console.log(`📦 Found ${orders.length} orders in database`);
        console.log('Orders sample:', orders.slice(0, 2).map(o => ({ _id: o._id, status: o.status, amount: o.amount })));
        res.json({ success: true, orders });
    } catch (error) {
        console.log('❌ Error in allOrders:', error);
        res.json({ success: false, message: error.message });
    }
}

// User Order Data For Frontend
const userOrders = async (req, res) => {
    try {
        const { userId } = req.body;
        console.log('=== USER ORDERS DEBUG ===');
        console.log('userId:', userId);
        
        const orders = await orderModel.find({ userId }).sort({ date: -1 });
        console.log('Found orders:', orders.length);
        
        if (orders.length > 0) {
            console.log('Sample order payment status:', {
                orderId: orders[0]._id,
                payment: orders[0].payment,
                paymentMethod: orders[0].paymentMethod,
                status: orders[0].status
            });
        }
        
        res.json({ success: true, orders });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// Update order status from Admin Panel
const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;
        const order = await orderModel.findById(orderId);
        
        if (!order) {
            return res.json({ success: false, message: 'Đơn hàng không tồn tại' });
        }

        const oldStatus = order.status;
        
        // ✅ Nếu hủy đơn hàng, hoàn lại kho
        if (status === 'Cancelled' && oldStatus !== 'Cancelled') {
            console.log('🔄 Restoring stock for cancelled order:', orderId);
            const restoreResult = await restoreStock(order.items);
            
            if (!restoreResult.success) {
                console.error('❌ Failed to restore stock:', restoreResult.message);
                return res.json({ 
                    success: false, 
                    message: 'Lỗi khi hoàn lại kho: ' + restoreResult.message 
                });
            }
            
            console.log('✅ Stock restored successfully for order:', orderId);
        }

        // Use .save() to trigger middleware instead of findByIdAndUpdate
        order.status = status;
        const updated = await order.save();
        console.log(`✅ Order ${orderId} status updated: ${oldStatus} → ${status}`);

        // ✅ Emit realtime + cập nhật thống kê
        const io = req.app.get('io');
        if (io) {
            io.to('admins').emit('order:update', updated);
            if (status === 'Cancelled') {
                io.to('admins').emit('stock:updated', { 
                    message: 'Tồn kho đã được hoàn lại do hủy đơn hàng',
                    orderId: orderId
                });
            }
            await emitStats(io);
        }

        res.json({ success: true, message: 'Cập nhật trạng thái thành công', order: updated });
    } catch (error) {
        console.error('❌ Error updating order status:', error);
        res.json({ success: false, message: error.message });
    }
}

// ✅ HỦY ĐỜN HÀNG VÀ HOÀN LẠI KHO
const cancelOrder = async (req, res) => {
    try {
        const { orderId, reason } = req.body;
        
        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.json({ success: false, message: 'Đơn hàng không tồn tại' });
        }

        if (order.status === 'Cancelled') {
            return res.json({ success: false, message: 'Đơn hàng đã được hủy trước đó' });
        }

        if (order.status === 'Delivered') {
            return res.json({ success: false, message: 'Không thể hủy đơn hàng đã giao' });
        }

        // Hoàn lại kho
        console.log('🔄 Restoring stock for cancelled order:', orderId);
        const restoreResult = await restoreStock(order.items);
        
        if (!restoreResult.success) {
            return res.json({ 
                success: false, 
                message: 'Lỗi khi hoàn lại kho: ' + restoreResult.message 
            });
        }

        // Cập nhật trạng thái đơn hàng
        const updated = await orderModel.findByIdAndUpdate(orderId, { 
            status: 'Cancelled',
            cancelReason: reason || 'Không có lý do',
            cancelDate: new Date()
        }, { new: true });

        console.log('✅ Order cancelled and stock restored:', orderId);

        // Emit realtime updates
        const io = req.app.get('io');
        if (io) {
            io.to('admins').emit('order:cancelled', updated);
            io.to('admins').emit('stock:updated', { 
                message: 'Tồn kho đã được hoàn lại do hủy đơn hàng',
                orderId: orderId
            });
            await emitStats(io);
        }

        res.json({ 
            success: true, 
            message: 'Đơn hàng đã được hủy và hoàn lại kho thành công',
            order: updated 
        });

    } catch (error) {
        console.error('❌ Error cancelling order:', error);
        res.json({ success: false, message: error.message });
    }
}

// Verify payment (can be used for any payment method)
const verifyPayment = async (req, res) => {
    try {
        const { orderId, paymentStatus } = req.body;
        const userId = req.body.userId || req.user?.id; // From auth middleware
        
        console.log('=== VERIFY PAYMENT DEBUG ===');
        console.log('orderId:', orderId);
        console.log('paymentStatus:', paymentStatus);
        console.log('userId from req.body:', req.body.userId);
        console.log('userId from req.user:', req.user?.id);
        console.log('Final userId:', userId);
        
        if (!userId) {
            return res.json({ success: false, message: 'User ID not found in request' });
        }
        
        // Find order and verify it belongs to the user
        const order = await orderModel.findById(orderId);
        if (!order) {
            console.log('❌ Order not found:', orderId);
            return res.json({ success: false, message: 'Order not found' });
        }
        
        console.log('Order found - userId:', order.userId, 'vs req userId:', userId);
        
        if (order.userId !== userId) {
            console.log('❌ Unauthorized access - order userId:', order.userId, 'vs req userId:', userId);
            return res.json({ success: false, message: 'Unauthorized access to order' });
        }
        
        const updated = await orderModel.findByIdAndUpdate(
          orderId,
          {
            payment: paymentStatus === 'success',
            status: paymentStatus === 'success' ? 'Order Placed' : 'pending'
          },
          { new: true }
        );
        console.log(`✅ Payment verified for order ${orderId}: ${paymentStatus}`);

        // ⬇️ MỚI: Emit realtime + cập nhật thống kê
        const io = req.app.get('io');
        if (io) {
            io.to('admins').emit('order:paid', updated);
            io.to('admins').emit('order:update', updated);
            console.log('[verifyPayment] Calling emitStats after payment verified:', orderId, paymentStatus);
            await emitStats(io);
        }

        res.json({ success: true, message: 'Payment verified successfully', order: updated });
    } catch (error) {
        console.error('❌ Error in verifyPayment:', error);
        res.json({ success: false, message: error.message });
    }
}

// Track order - get tracking info for customer
const trackOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.body.userId || req.user?.id; // From auth middleware

        console.log('=== TRACK ORDER DEBUG ===');
        console.log('orderId:', orderId);
        console.log('userId from req.body:', req.body.userId);
        console.log('userId from req.user:', req.user?.id);
        console.log('Final userId:', userId);

        // Find order first
        const order = await orderModel.findById(orderId);

        if (!order) {
            console.log('❌ Order not found:', orderId);
            return res.json({ success: false, message: 'Đơn hàng không tồn tại' });
        }

        // Try to populate assignedShipper first (this usually works better)
        if (order.assignedShipper) {
            await order.populate({
                path: 'assignedShipper',
                select: 'name phone status email address'
            });
            console.log('✅ assignedShipper populated:', order.populated('assignedShipper') ? 'yes' : 'no');
        }

        // Try alternative approach for shippingInfo.shipperId
        if (order.shippingInfo?.shipperId) {
            try {
                // Manual lookup instead of nested populate
                const shipper = await shipperModel.findById(order.shippingInfo.shipperId).select('name phone status email address');
                if (shipper) {
                    // Manually attach the shipper data
                    order.shippingInfo.shipperId = shipper;
                    console.log('✅ shippingInfo.shipperId manually populated with:', shipper.name, 'at', shipper.address);
                } else {
                    console.log('⚠️ Shipper not found for shippingInfo.shipperId:', order.shippingInfo.shipperId);
                }
            } catch (populateError) {
                console.log('❌ Error manually populating shippingInfo.shipperId:', populateError.message);
            }
        }

        console.log('Order found - userId:', order.userId, 'vs req userId:', userId);

        // Verify order belongs to user
        if (userId && order.userId !== userId) {
            console.log('❌ Unauthorized access - order userId:', order.userId, 'vs req userId:', userId);
            return res.json({ success: false, message: 'Không có quyền truy cập đơn hàng này' });
        }

        // Get tracking data using the order method
        const trackingData = order.getTrackingData();
        
        console.log('✅ Tracking data retrieved for order:', orderId);
        console.log('🔍 Debug order data:');
        console.log('- assignedShipper:', order.assignedShipper ? 'exists' : 'null');
        console.log('- shippingInfo.shipperId:', order.shippingInfo?.shipperId ? 'exists' : 'null');
        console.log('- populated assignedShipper:', order.populated('assignedShipper') ? 'populated' : 'not populated');
        console.log('- populated shippingInfo.shipperId:', order.populated('shippingInfo.shipperId') ? 'populated' : 'not populated');
        console.log('- trackingData.shipper:', trackingData.shipper ? 'exists' : 'null');
        if (trackingData.shipper) {
            console.log('  - shipper name:', trackingData.shipper.name);
            console.log('  - shipper phone:', trackingData.shipper.phone);
        }

        res.json({ 
            success: true, 
            trackingData 
        });

    } catch (error) {
        console.error('❌ Error tracking order:', error);
        res.json({ success: false, message: error.message });
    }
};

// Update order status and location by shipper
const updateOrderStatusByShipper = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status, location, notes } = req.body;
        const shipperId = req.shipperId; // From shipper auth middleware

        // Find order and verify shipper assignment
        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.json({ success: false, message: 'Đơn hàng không tồn tại' });
        }

        if (!order.shippingInfo || order.shippingInfo.shipperId?.toString() !== shipperId) {
            return res.json({ success: false, message: 'Bạn không được phân công giao đơn hàng này' });
        }

        // Update delivery status
        if (status) {
            await order.updateDeliveryStatus(status, notes);
        }

        // Update shipper location if provided
        if (location && location.latitude && location.longitude) {
            await order.updateShipperLocation(location.latitude, location.longitude, location.accuracy);
        }

        // Add to tracking timeline
        await order.addToTrackingTimeline(status || 'Cập nhật vị trí', location, notes);

        // Emit real-time updates
        const io = req.app.get('io');
        if (io) {
            io.to('admins').emit('order:tracking-update', {
                orderId: order._id,
                status: order.status,
                deliveryStatus: order.shippingInfo.deliveryStatus,
                location: order.shippingInfo.currentShipperLocation
            });
            await emitStats(io);
        }

        res.json({ 
            success: true, 
            message: 'Cập nhật trạng thái thành công',
            order: order
        });

    } catch (error) {
        console.error('❌ Error updating order status by shipper:', error);
        res.json({ success: false, message: error.message });
    }
};

export { placeOrder, allOrders, userOrders, updateStatus, verifyPayment, placeOrderStripe, cancelOrder, trackOrder, updateOrderStatusByShipper };
