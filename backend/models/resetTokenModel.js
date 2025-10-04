import mongoose from "mongoose";

const resetTokenSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'user'
    },
    email: {
        type: String,
        required: true
    },
    token: {
        type: String,
        required: true
    },
    code: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 3600 // Token expires after 1 hour
    }
});

const resetTokenModel = mongoose.models.resetToken || mongoose.model('resetToken', resetTokenSchema);

export default resetTokenModel;
