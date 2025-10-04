import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    items: { type: Array, required: true },
    amount: { type: Number, required: true },
    address: { type: Object, required: true },
    status: { type: String, required: true, default: 'Order Placed' },
    paymentMethod: { type: String, required: true },
    payment: { type: Boolean, required: true, default: false },
    
    date: { type: Number, required: true },
    
    // Shipper được gán đơn hàng
    assignedShipper: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'shipper',
        default: null
    },
    
    // ===== SHIPPING & DELIVERY INFO =====
    shippingInfo: {
        shipperId: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: 'shipper' 
        },
        assignedAt: Date,
        pickedUpAt: Date,
        deliveredAt: Date,
        estimatedDeliveryTime: Date,
        actualDeliveryTime: Date,
        
        // Delivery status tracking
        deliveryStatus: {
            type: String,
            enum: ['pending', 'assigned', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned'],
            default: 'pending'
        },
        
        // Delivery location details
        pickupLocation: {
            address: { type: String, default: 'Main Warehouse' },
            latitude: Number,
            longitude: Number,
            contactPerson: String,
            contactPhone: String
        },
        
        deliveryLocation: {
            address: String,
            latitude: Number,
            longitude: Number,
            specialInstructions: String
        },
        
        // Delivery attempts
        deliveryAttempts: [{
            attemptNumber: { type: Number, required: true },
            attemptDate: { type: Date, default: Date.now },
            status: { 
                type: String, 
                enum: ['successful', 'failed', 'customer_not_available', 'address_issue', 'other'],
                required: true 
            },
            notes: String,
            failureReason: String
        }],
        
        // Shipping cost
        shippingCost: { 
            type: Number, 
            default: 0 
        },
        shippingMethod: {
            type: String,
            enum: ['standard', 'express', 'same_day', 'next_day'],
            default: 'standard'
        },
        
        // Tracking info
        trackingNumber: {
            type: String,
            unique: true,
            sparse: true
        },
        
        // Real-time tracking timeline for customer
        trackingTimeline: [{
            status: {
                type: String,
                required: true
            },
            timestamp: {
                type: Date,
                default: Date.now
            },
            location: {
                latitude: Number,
                longitude: Number,
                address: String
            },
            notes: String
        }],
        
        // Current shipper location for real-time tracking
        currentShipperLocation: {
            latitude: Number,
            longitude: Number,
            lastUpdated: {
                type: Date,
                default: Date.now
            },
            accuracy: Number // GPS accuracy in meters
        },
        
        // Delivery rating by customer
        deliveryRating: {
            rating: { type: Number, min: 1, max: 5 },
            comment: String,
            ratedAt: Date
        }
    },
    
    // ===== INVENTORY TRACKING =====
    inventoryStatus: {
        type: String,
        enum: ['pending', 'reserved', 'allocated', 'picked', 'shipped'],
        default: 'pending'
    },
    
    // Track which items were reserved/allocated
    itemsStatus: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product' },
        sku: String,
        size: String,
        quantity: Number,
        reservedAt: Date,
        allocatedAt: Date,
        pickedAt: Date,
        status: {
            type: String,
            enum: ['pending', 'reserved', 'allocated', 'picked', 'shipped', 'out_of_stock'],
            default: 'pending'
        }
    }],
    
    // ===== ORDER PRIORITY =====
    priority: {
        type: String,
        enum: ['low', 'normal', 'high', 'urgent'],
        default: 'normal'
    },
    
    // ===== ADDITIONAL INFO =====
    specialRequests: String,
    giftMessage: String,
    orderSource: {
        type: String,
        enum: ['website', 'mobile_app', 'phone', 'admin'],
        default: 'website'
    },
    
    // ===== TIMESTAMPS =====
    processedAt: Date,
    shippedAt: Date,
    cancelledAt: Date,
    returnedAt: Date,
    
    // ===== CANCELLATION INFO =====
    cancellation: {
        reason: String,
        cancelledBy: { 
            type: String, 
            enum: ['customer', 'admin', 'system', 'shipper'] 
        },
        cancelledAt: Date,
        refundAmount: Number,
        refundStatus: {
            type: String,
            enum: ['pending', 'processed', 'failed', 'not_applicable']
        }
    },

    // ===== COUPON INFO =====
    appliedCoupon: {
        couponId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'coupon'
        },
        code: String,
        discountType: {
            type: String,
            enum: ['Percent', 'FixedAmount', 'FreeShipping']
        },
        discountAmount: {
            type: Number,
            default: 0
        }
    },
    
    // Total discount amount (sum of all discounts)
    totalDiscountAmount: {
        type: Number,
        default: 0
    },
    
    // Original amount before discounts
    originalAmount: {
        type: Number,
        required: true
    },
    
    // Final amount after all discounts
    finalAmount: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

// ===== INDEXES =====
orderSchema.index({ userId: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'shippingInfo.shipperId': 1 });
orderSchema.index({ 'shippingInfo.deliveryStatus': 1 });
orderSchema.index({ trackingNumber: 1 });
orderSchema.index({ date: -1 });

// ===== VIRTUAL FIELDS =====
orderSchema.virtual('isDelivered').get(function() {
    return this.shippingInfo && this.shippingInfo.deliveryStatus === 'delivered';
});

orderSchema.virtual('deliveryDuration').get(function() {
    if (this.shippingInfo && this.shippingInfo.assignedAt && this.shippingInfo.deliveredAt) {
        return this.shippingInfo.deliveredAt - this.shippingInfo.assignedAt;
    }
    return null;
});

orderSchema.virtual('isOverdue').get(function() {
    if (this.shippingInfo && this.shippingInfo.estimatedDeliveryTime) {
        return new Date() > this.shippingInfo.estimatedDeliveryTime && !this.isDelivered;
    }
    return false;
});

// ===== METHODS =====
orderSchema.methods.assignToShipper = function(shipperId, estimatedDeliveryTime) {
    this.shippingInfo = {
        ...this.shippingInfo,
        shipperId,
        assignedAt: new Date(),
        estimatedDeliveryTime,
        deliveryStatus: 'assigned'
    };
    
    // Generate tracking number if not exists
    if (!this.shippingInfo.trackingNumber) {
        this.shippingInfo.trackingNumber = `TN${Date.now()}${Math.floor(Math.random() * 1000)}`;
    }
    
    return this.save();
};

orderSchema.methods.updateDeliveryStatus = function(newStatus, notes = '') {
    if (!this.shippingInfo) {
        this.shippingInfo = {};
    }
    
    this.shippingInfo.deliveryStatus = newStatus;
    
    // Update relevant timestamps
    const now = new Date();
    switch (newStatus) {
        case 'picked_up':
            this.shippingInfo.pickedUpAt = now;
            break;
        case 'delivered':
            this.shippingInfo.deliveredAt = now;
            this.shippingInfo.actualDeliveryTime = now;
            this.status = 'Delivered';
            break;
        case 'failed':
            this.addDeliveryAttempt('failed', notes);
            break;
    }
    
    return this.save();
};

orderSchema.methods.addDeliveryAttempt = function(status, notes = '', failureReason = '') {
    if (!this.shippingInfo) {
        this.shippingInfo = {};
    }
    if (!this.shippingInfo.deliveryAttempts) {
        this.shippingInfo.deliveryAttempts = [];
    }
    
    const attemptNumber = this.shippingInfo.deliveryAttempts.length + 1;
    
    this.shippingInfo.deliveryAttempts.push({
        attemptNumber,
        status,
        notes,
        failureReason,
        attemptDate: new Date()
    });
    
    return this.save();
};

orderSchema.methods.rateDelivery = function(rating, comment = '') {
    if (!this.shippingInfo) {
        throw new Error('No shipping information found for this order');
    }
    
    if (!this.isDelivered) {
        throw new Error('Order must be delivered before rating');
    }
    
    this.shippingInfo.deliveryRating = {
        rating,
        comment,
        ratedAt: new Date()
    };
    
    return this.save();
};

// Add to tracking timeline
orderSchema.methods.addToTrackingTimeline = function(status, location = null, notes = '') {
    if (!this.shippingInfo) {
        this.shippingInfo = {};
    }
    if (!this.shippingInfo.trackingTimeline) {
        this.shippingInfo.trackingTimeline = [];
    }
    
    const timelineEntry = {
        status,
        timestamp: new Date(),
        notes
    };
    
    if (location && location.latitude && location.longitude) {
        timelineEntry.location = {
            latitude: location.latitude,
            longitude: location.longitude,
            address: location.address || ''
        };
    }
    
    this.shippingInfo.trackingTimeline.push(timelineEntry);
    return this.save();
};

// Update shipper current location
orderSchema.methods.updateShipperLocation = function(latitude, longitude, accuracy = null) {
    if (!this.shippingInfo) {
        this.shippingInfo = {};
    }
    
    this.shippingInfo.currentShipperLocation = {
        latitude,
        longitude,
        lastUpdated: new Date(),
        accuracy: accuracy || null
    };
    
    return this.save();
};

// Get tracking data for customer
orderSchema.methods.getTrackingData = function() {
    // Get shipper from either shippingInfo.shipperId or assignedShipper
    const shippingShipper = this.populated('shippingInfo.shipperId') || this.shippingInfo?.shipperId;
    const assignedShipper = this.populated('assignedShipper') || null;
    
    // If shippingInfo.shipperId is manually populated (object with name), use it
    let shipper = null;
    if (shippingShipper && typeof shippingShipper === 'object' && shippingShipper.name) {
        shipper = shippingShipper;
        console.log('🎯 Using shippingInfo.shipperId (manual):', shipper.name);
    } else if (assignedShipper && assignedShipper.name) {
        shipper = assignedShipper;
        console.log('🎯 Using assignedShipper (populated):', shipper.name);
    }
    
    console.log('🔍 getTrackingData debug:');
    console.log('- Order ID:', this._id);
    console.log('- assignedShipper raw:', this.assignedShipper);
    console.log('- shippingInfo.shipperId raw:', this.shippingInfo?.shipperId);
    console.log('- shippingShipper type:', typeof shippingShipper, shippingShipper?.name || 'no name');
    console.log('- assignedShipper populated:', assignedShipper ? {id: assignedShipper._id, name: assignedShipper.name, phone: assignedShipper.phone} : 'null');
    console.log('- selected shipper:', shipper ? shipper.name : 'null');
    
    // Only return actual timeline data, no fake data
    const timeline = this.shippingInfo?.trackingTimeline || [];
    
    // Only provide shipper info if there's a real shipper assigned
    let shipperInfo = null;
    if (shipper && shipper.name) {
        shipperInfo = {
            name: shipper.name,
            phone: shipper.phone || null,
            address: shipper.address || 'Địa chỉ chưa cập nhật',
            location: this.shippingInfo?.currentShipperLocation || {
                latitude: 10.8231,
                longitude: 106.6297,
                address: shipper.address || 'TP.HCM',
                lastUpdated: new Date()
            }
        };
        console.log('✅ Shipper info created:', {
            name: shipperInfo.name,
            phone: shipperInfo.phone,
            address: shipperInfo.address
        });
    } else {
        console.log('⚠️ No valid shipper found to create info');
        // If order has shipped status but no populated shipper, try to provide basic info
        if (['Shipped', 'Out for delivery', 'Delivered', 'Đang giao hàng'].includes(this.status)) {
            if (this.assignedShipper || this.shippingInfo?.shipperId) {
                console.log('🔧 Order has shipper ID but not populated, creating basic info');
                shipperInfo = {
                    name: 'Shipper đang cập nhật',
                    phone: 'Đang cập nhật',
                    address: 'Địa chỉ đang cập nhật',
                    location: {
                        latitude: 10.8231,
                        longitude: 106.6297,
                        address: 'TP.HCM',
                        lastUpdated: new Date()
                    }
                };
            }
        }
    }
    
    const result = {
        orderId: this._id,
        status: this.status,
        deliveryStatus: this.shippingInfo?.deliveryStatus || 'pending',
        timeline: timeline,
        shipper: shipperInfo,
        estimateDelivery: this.shippingInfo?.estimatedDeliveryTime || null,
        trackingNumber: this.shippingInfo?.trackingNumber || null,
        deliveryAddress: this.address,
        note: this.specialRequests || ''
    };
    
    console.log('📦 Final tracking result shipper:', result.shipper);
    return result;
};

// ===== MIDDLEWARE =====
orderSchema.pre('save', function(next) {
    // Generate tracking number if order is being processed and doesn't have one
    if (this.isModified('status') && 
        ['Packing', 'Shipped', 'Out for delivery'].includes(this.status) && 
        (!this.shippingInfo || !this.shippingInfo.trackingNumber)) {
        
        if (!this.shippingInfo) this.shippingInfo = {};
        this.shippingInfo.trackingNumber = `TN${Date.now()}${Math.floor(Math.random() * 1000)}`;
    }
    
    // Set processedAt timestamp when status changes from 'Order Placed'
    if (this.isModified('status') && this.status !== 'Order Placed' && !this.processedAt) {
        this.processedAt = new Date();
    }
    
    // Set shippedAt timestamp when status becomes 'Shipped'
    if (this.isModified('status') && this.status === 'Shipped' && !this.shippedAt) {
        this.shippedAt = new Date();
    }
    
    // Auto-generate tracking timeline when status changes
    if (this.isModified('status')) {
        console.log(`🔄 Order ${this._id} status changing to: ${this.status}`);
        
        if (!this.shippingInfo) this.shippingInfo = {};
        if (!this.shippingInfo.trackingTimeline) this.shippingInfo.trackingTimeline = [];
        
        // Only add basic timeline entries, no fake progression
        const existingStatuses = this.shippingInfo.trackingTimeline.map(item => item.status);
        console.log(`📝 Existing timeline statuses:`, existingStatuses);
        
        // Only add current status if not exists and it's meaningful
        if (!existingStatuses.includes(this.status)) {
            let timelineEntry = null;
            
            switch(this.status) {
                case 'Order Placed':
                    timelineEntry = {
                        status: 'Order Placed',
                        timestamp: new Date(),
                        notes: 'Đơn hàng đã được đặt thành công',
                        location: { address: 'Hệ thống' }
                    };
                    break;
                    
                case 'Packing':
                    timelineEntry = {
                        status: 'Packing',
                        timestamp: new Date(),
                        notes: 'Đơn hàng đang được chuẩn bị',
                        location: { address: 'Kho hàng' }
                    };
                    break;
                    
                case 'Shipped':
                    timelineEntry = {
                        status: 'Shipped',
                        timestamp: new Date(),
                        notes: 'Đơn hàng đã được giao cho shipper',
                        location: { address: 'Trung tâm vận chuyển' }
                    };
                    break;
                    
                case 'Đang giao hàng':
                case 'Out for delivery':
                    // Only add if there's actually a shipper assigned
                    if (this.shippingInfo.shipperId || this.assignedShipper) {
                        timelineEntry = {
                            status: this.status,
                            timestamp: new Date(),
                            notes: 'Shipper đang giao hàng đến địa chỉ của bạn',
                            location: { address: 'Đang vận chuyển' }
                        };
                    }
                    break;
                    
                case 'Delivered':
                case 'Đã giao hàng':
                    timelineEntry = {
                        status: this.status,
                        timestamp: new Date(),
                        notes: 'Đơn hàng đã được giao thành công',
                        location: { 
                            address: `${this.address?.street || ''}, ${this.address?.city || ''}` 
                        }
                    };
                    break;
            }
            
            if (timelineEntry) {
                console.log(`✅ Adding timeline entry:`, timelineEntry);
                this.shippingInfo.trackingTimeline.push(timelineEntry);
                // Sort timeline by timestamp
                this.shippingInfo.trackingTimeline.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
            } else {
                console.log(`⚠️ No timeline entry created for status: ${this.status}`);
            }
        } else {
            console.log(`ℹ️ Timeline entry for ${this.status} already exists`);
        }
    }
    
    next();
});

const orderModel = mongoose.models.order || mongoose.model('order', orderSchema);

export default orderModel;