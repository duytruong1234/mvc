import mongoose from "mongoose";

const wishlistSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
        index: true
    },
    products: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'product',
            required: true
        },
        addedAt: {
            type: Date,
            default: Date.now
        }
    }]
}, {
    timestamps: true
});

// Compound index để tránh duplicate
wishlistSchema.index({ userId: 1, 'products.productId': 1 }, { unique: false });

// Virtual để đếm số sản phẩm trong wishlist
wishlistSchema.virtual('totalItems').get(function() {
    return this.products ? this.products.length : 0;
});

// Method để thêm sản phẩm vào wishlist
wishlistSchema.methods.addProduct = function(productId) {
    const existingProduct = this.products.find(
        item => item.productId.toString() === productId.toString()
    );
    
    if (!existingProduct) {
        this.products.push({
            productId: productId,
            addedAt: new Date()
        });
    }
    
    return this.save();
};

// Method để xóa sản phẩm khỏi wishlist
wishlistSchema.methods.removeProduct = function(productId) {
    this.products = this.products.filter(
        item => item.productId.toString() !== productId.toString()
    );
    
    return this.save();
};

// Method để kiểm tra sản phẩm có trong wishlist không
wishlistSchema.methods.hasProduct = function(productId) {
    return this.products.some(
        item => item.productId.toString() === productId.toString()
    );
};

const wishlistModel = mongoose.model("wishlist", wishlistSchema);

export default wishlistModel;
