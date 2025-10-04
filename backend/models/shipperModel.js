import mongoose from "mongoose";

const shipperSchema = new mongoose.Schema({
    // Thông tin cơ bản
    name: { 
        type: String, 
        required: [true, 'Tên shipper là bắt buộc'],
        trim: true
    },
    phone: { 
        type: String, 
        required: [true, 'Số điện thoại là bắt buộc'],
        unique: true
    },
    
    // Thông tin đăng nhập
    email: {
        type: String,
        required: [true, 'Email là bắt buộc'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email không hợp lệ']
    },
    password: {
        type: String,
        required: [true, 'Mật khẩu là bắt buộc'],
        minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự']
    },
    
    // Địa chỉ
    address: {
        type: String,
        default: ''
    },
    
    // Trạng thái (rảnh hoặc đang giao)
    status: {
        type: String,
        enum: ['rảnh', 'đang giao'],
        default: 'rảnh'
    },
    
    // Đơn hàng hiện tại (nếu đang giao)
    currentOrder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'order',
        default: null
    },
    
    // Lịch sử giao hàng - mảng đơn giản
    deliveryHistory: [{
        orderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'order'
        },
        deliveredAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['đã giao thành công', 'thất bại'],
            required: true
        },
        notes: String
    }]
}, {
    timestamps: true
});

// Index cho tìm kiếm nhanh
shipperSchema.index({ status: 1 });
shipperSchema.index({ email: 1 });
shipperSchema.index({ phone: 1 });

const shipperModel = mongoose.model.shipper || mongoose.model("shipper", shipperSchema);

export default shipperModel;
