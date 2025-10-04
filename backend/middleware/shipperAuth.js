import shipperModel from "../models/shipperModel.js";
import jwt from 'jsonwebtoken';

// Middleware xác thực shipper bằng JWT token
const shipperAuth = async (req, res, next) => {
    try {
        // Lấy token từ header
        const token = req.headers.token || req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            return res.json({ success: false, message: "Thiếu token xác thực" });
        }

        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Tìm shipper theo ID từ token
        const shipper = await shipperModel.findById(decoded.id);
        if (!shipper) {
            return res.json({ success: false, message: "Shipper không tồn tại" });
        }

        // Thêm thông tin shipper vào request để sử dụng trong controller
        req.user = { id: shipper._id };
        req.shipper = shipper;
        next();

    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.json({ success: false, message: "Token không hợp lệ" });
        }
        if (error.name === 'TokenExpiredError') {
            return res.json({ success: false, message: "Token đã hết hạn" });
        }
        
        console.log(error);
        res.json({ success: false, message: "Lỗi xác thực shipper" });
    }
}

export default shipperAuth;
