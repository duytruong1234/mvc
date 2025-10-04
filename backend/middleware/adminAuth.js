import jwt from 'jsonwebtoken';

const adminAuth = async (req, res, next) => {
    try {
        const { token } = req.headers;
        if (!token) {
            return res.json({ success: false, message: 'Not Authorized Login Again' });
        }
        const token_decode = jwt.verify(token, process.env.JWT_SECRET);
        if (!token_decode.admin) {
            return res.json({ success: false, message: 'Not Authorized Login Again' });
        }
        // Set userId to null for admin operations (or use a specific admin ObjectId if you have one)
        req.userId = null; // This will work with the coupon model
        next();
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

export default adminAuth;
