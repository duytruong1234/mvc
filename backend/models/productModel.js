import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: Array, required: true },
    category: { type: String, required: true },
    subCategory: { type: String, required: true },
    sizes: { type: Array, required: true },
    bestseller: { type: Boolean, default: false },
    date: { type: Number, required: true },
    
    // ===== SALE/DISCOUNT FIELDS =====
    onSale: { type: Boolean, default: false },
    salePrice: { 
        type: Number, 
        min: [0, 'Sale price cannot be negative']
    },
    discountPercentage: { type: Number },
    saleStartDate: { type: Date },
    saleEndDate: { type: Date },
    isFlashSale: { type: Boolean, default: false },
    
    // ===== SAFETY EQUIPMENT SPECIFIC FIELDS =====
    certifications: [{
        standard: { type: String }, // VD: CE, ANSI, OSHA
        certNumber: { type: String },
        expiryDate: { type: Date },
        issuedBy: { type: String }
    }],
    
    safetyLevel: {
        type: String,
        enum: ['basic', 'standard', 'high', 'premium'],
        default: 'standard'
    },
    
    protectionType: [{
        type: String, // head, eye, hand, foot, body, respiratory
        required: true
    }],
    
    material: {
        primary: { type: String }, // VD: polycarbonate, leather, steel
        secondary: { type: String },
        properties: [String] // water-resistant, fire-resistant, anti-static
    },
    
    usageEnvironment: [{
        type: String // construction, factory, laboratory, outdoor
    }],
    
    compliance: [{
        regulation: { type: String }, // OSHA, ANSI Z87.1, EN 166
        level: { type: String }
    }],
    
    // ===== INVENTORY MANAGEMENT FIELDS =====
    stock: { 
        type: Number, 
        required: true, 
        default: 0,
        min: [0, 'Stock cannot be negative']
    },
    stockBySize: [{
        size: { type: String, required: true },
        quantity: { type: Number, required: true, min: 0, default: 0 }
    }],
    minStockLevel: { 
        type: Number, 
        default: 5,
        min: [0, 'Minimum stock level cannot be negative']
    },
    maxStockLevel: { 
        type: Number, 
        default: 1000 
    },
    reorderPoint: { 
        type: Number, 
        default: 10,
        min: [0, 'Reorder point cannot be negative']
    },
    
    // Thông tin nhà cung cấp
    supplier: {
        name: { type: String },
        contactInfo: { type: String },
        email: { type: String }
    },
    
    // SKU (Stock Keeping Unit)
    sku: { 
        type: String, 
        unique: true,
        sparse: true // Allows multiple null values
    },
    
    // Trạng thái sản phẩm
    status: {
        type: String,
        enum: ['active', 'inactive', 'discontinued', 'out_of_stock'],
        default: 'active'
    },
    
    // Thông tin kho
    warehouse: {
        location: { type: String, default: 'Main Warehouse' },
        section: { type: String },
        shelf: { type: String }
    },
    
    // ===== REVIEW & RATING FIELDS =====
    averageRating: {
        type: Number,
        default: 0,
        min: [0, 'Rating cannot be negative'],
        max: [5, 'Rating cannot exceed 5']
    },
    totalReviews: {
        type: Number,
        default: 0,
        min: [0, 'Total reviews cannot be negative']
    },
    ratingBreakdown: {
        1: { type: Number, default: 0 },
        2: { type: Number, default: 0 },
        3: { type: Number, default: 0 },
        4: { type: Number, default: 0 },
        5: { type: Number, default: 0 }
    },
    
    // Lịch sử thay đổi stock
    stockHistory: [{
        type: { type: String, enum: ['in', 'out', 'adjustment', 'restock'], required: true },
        quantity: { type: Number, required: true },
        reason: { type: String, required: true },
        date: { type: Date, default: Date.now },
        orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'order' },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        notes: { type: String },
        size: { type: String },
        remainingStock: { type: Number }
    }],
    
    // Metadata
    lastStockUpdate: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' }
}, {
    timestamps: true // Tự động thêm createdAt và updatedAt
});

// ===== INDEXES =====
productSchema.index({ sku: 1 });
productSchema.index({ category: 1, subCategory: 1 });
productSchema.index({ stock: 1 });
productSchema.index({ status: 1 });
productSchema.index({ safetyLevel: 1 });
productSchema.index({ protectionType: 1 });
productSchema.index({ 'certifications.standard': 1 });

// ===== VIRTUAL FIELDS =====
productSchema.virtual('isLowStock').get(function() {
    return this.stock <= this.reorderPoint;
});

productSchema.virtual('isOutOfStock').get(function() {
    return this.stock <= 0;
});

productSchema.virtual('totalStockValue').get(function() {
    return this.stock * this.price;
});

productSchema.virtual('currentPrice').get(function() {
    if (this.onSale && this.salePrice) {
        // Check if sale is currently active
        const now = new Date();
        if ((!this.saleStartDate || now >= this.saleStartDate) && 
            (!this.saleEndDate || now <= this.saleEndDate)) {
            return this.salePrice;
        }
    }
    return this.price;
});

productSchema.virtual('savings').get(function() {
    if (this.onSale && this.salePrice && this.salePrice < this.price) {
        return this.price - this.salePrice;
    }
    return 0;
});

productSchema.virtual('isSaleActive').get(function() {
    if (!this.onSale) return false;
    
    const now = new Date();
    const saleActive = (!this.saleStartDate || now >= this.saleStartDate) && 
                      (!this.saleEndDate || now <= this.saleEndDate);
    return saleActive;
});

// ===== METHODS =====
productSchema.methods.reduceStock = function(quantity, orderId, reason = 'Order placed') {
    if (this.stock < quantity) {
        throw new Error(`Insufficient stock. Available: ${this.stock}, Requested: ${quantity}`);
    }
    
    this.stock -= quantity;
    this.stockHistory.push({
        type: 'out',
        quantity: -quantity,
        reason,
        orderId,
        date: new Date()
    });
    
    if (this.stock <= 0) {
        this.status = 'out_of_stock';
    }
    
    this.lastStockUpdate = new Date();
    return this.save();
};

productSchema.methods.addStock = function(quantity, reason = 'Stock replenishment', userId = null) {
    this.stock += quantity;
    this.stockHistory.push({
        type: 'in',
        quantity,
        reason,
        userId,
        date: new Date()
    });
    
    if (this.status === 'out_of_stock' && this.stock > 0) {
        this.status = 'active';
    }
    
    this.lastStockUpdate = new Date();
    return this.save();
};

productSchema.methods.adjustStock = function(newQuantity, reason = 'Stock adjustment', userId = null) {
    const difference = newQuantity - this.stock;
    this.stock = newQuantity;
    
    this.stockHistory.push({
        type: 'adjustment',
        quantity: difference,
        reason,
        userId,
        date: new Date()
    });
    
    if (newQuantity <= 0) {
        this.status = 'out_of_stock';
    } else if (this.status === 'out_of_stock') {
        this.status = 'active';
    }
    
    this.lastStockUpdate = new Date();
    return this.save();
};

// ===== REVIEW METHODS =====
productSchema.methods.updateRating = async function(ratingData) {
    this.averageRating = ratingData.averageRating;
    this.totalReviews = ratingData.totalReviews;
    this.ratingBreakdown = ratingData.ratingBreakdown;
    return this.save();
};

// ===== MIDDLEWARE =====
// Auto-calculate discount percentage when sale price is set
productSchema.pre('save', function(next) {
    if (this.isModified('salePrice') || this.isModified('price')) {
        if (this.onSale && this.salePrice && this.price > 0) {
            this.discountPercentage = Math.round(((this.price - this.salePrice) / this.price) * 100);
        } else {
            this.discountPercentage = 0;
        }
    }
    next();
});

// Auto-generate SKU if not provided
productSchema.pre('save', function(next) {
    if (!this.sku && this.isNew) {
        // Generate SKU: CATEGORY-SUBCATEGORY-RANDOM
        const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        this.sku = `${this.category.toUpperCase()}-${this.subCategory.toUpperCase()}-${randomNum}`;
    }
    next();
});

// Update stockBySize when sizes change
productSchema.pre('save', function(next) {
    if (this.isModified('sizes')) {
        // Initialize stockBySize for new sizes
        const currentSizes = this.stockBySize.map(s => s.size);
        this.sizes.forEach(size => {
            if (!currentSizes.includes(size)) {
                this.stockBySize.push({ size, quantity: 0 });
            }
        });
        
        // Remove stockBySize for sizes that no longer exist
        this.stockBySize = this.stockBySize.filter(s => this.sizes.includes(s.size));
    }
    next();
});

// Auto-calculate total stock from stockBySize
productSchema.pre('save', function(next) {
    if (this.isModified('stockBySize') && this.stockBySize.length > 0) {
        // Calculate total stock from stockBySize
        const totalFromStockBySize = this.stockBySize.reduce((total, sizeStock) => total + sizeStock.quantity, 0);
        this.stock = totalFromStockBySize;
    }
    next();
});

const productModel = mongoose.model.product || mongoose.model("product", productSchema);

export default productModel;
