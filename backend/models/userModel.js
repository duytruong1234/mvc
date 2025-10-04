import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    avatar: { type: String, default: '' },
    cartData: { type: Object, default: {} },
    role: { 
        type: String, 
        enum: ['customer', 'admin', 'shipper'], 
        default: 'customer' 
    },
    status: { 
        type: String, 
        enum: ['active', 'inactive', 'blocked'], 
        default: 'active' 
    },
    lastLogin: { type: Date, default: null },
    isEmailVerified: { type: Boolean, default: false }
}, { minimize: false, timestamps: true })

const userModel = mongoose.models.user || mongoose.model('user', userSchema);

export default userModel
