import jwt from 'jsonwebtoken';

const authUser = async (req, res, next) => {
    const { token } = req.headers;
    console.log('=== AUTH MIDDLEWARE DEBUG ===');
    console.log('Received token:', token ? `${token.substring(0, 20)}...` : 'No token');
    console.log('Request method:', req.method);
    console.log('Request URL:', req.url);

    if (!token) {
        console.log('❌ No token provided');
        return res.json({ success: false, message: 'Not Authorized Login Again' });
    }

    try {
        const token_decode = jwt.verify(token, process.env.JWT_SECRET);
        console.log('✅ Token decoded successfully:', token_decode);
        
        // Đảm bảo req.body tồn tại
        if (!req.body) {
            req.body = {};
        }
        
        // Set userId vào req.body - kiểm tra cả id và _id
        const userId = token_decode.id || token_decode._id || token_decode.userId;
        req.body.userId = userId;
        req.userId = userId; // Also set directly on req for compatibility
        
        // Also set req.user for other potential uses
        req.user = {
            id: userId,
            ...token_decode
        };
        
        console.log('✅ UserId set to req.body:', req.body.userId);
        console.log('✅ req.user set to:', req.user);
        
        next();
    } catch (error) {
        console.log('❌ Auth middleware error:', error.message);
        res.json({ success: false, message: 'Invalid token, please login again' });
    }
}

export default authUser;
