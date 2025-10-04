import shipperModel from "../models/shipperModel.js";
import orderModel from "../models/orderModel.js";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// ========== API CHO SHIPPER APP/MOBILE ==========
// Các API này dành cho ứng dụng shipper sử dụng (mobile app)

// 1. Đăng nhập shipper (bằng email và password) 
const shipperLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({ success: false, message: "Vui lòng nhập email và mật khẩu" });
        }

        const shipper = await shipperModel.findOne({ email })
            .populate('currentOrder', 'amount address status date items');

        if (!shipper) {
            return res.json({ success: false, message: "Email hoặc mật khẩu không đúng" });
        }

        // Kiểm tra mật khẩu
        const isValidPassword = await bcrypt.compare(password, shipper.password);
        if (!isValidPassword) {
            return res.json({ success: false, message: "Email hoặc mật khẩu không đúng" });
        }

        // Tạo JWT token
        const token = jwt.sign(
            { id: shipper._id },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        res.json({ 
            success: true, 
            message: "Đăng nhập thành công",
            token,
            shipper: {
                _id: shipper._id,
                name: shipper.name,
                phone: shipper.phone,
                email: shipper.email,
                status: shipper.status,
                currentOrder: shipper.currentOrder,
                totalDeliveries: shipper.deliveryHistory.length
            }
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 2. Lấy thông tin đơn hàng hiện tại của shipper
const getCurrentOrder = async (req, res) => {
    try {
        const { shipperId } = req.params;

        if (!shipperId) {
            return res.json({ success: false, message: "ID shipper là bắt buộc" });
        }

        const shipper = await shipperModel.findById(shipperId)
            .populate({
                path: 'currentOrder',
                select: 'amount address status date items paymentMethod userId',
                populate: {
                    path: 'userId',
                    select: 'name phone'
                }
            });

        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        if (!shipper.currentOrder) {
            return res.json({ 
                success: true, 
                message: "Shipper hiện không có đơn hàng nào",
                currentOrder: null
            });
        }

        res.json({ 
            success: true, 
            currentOrder: shipper.currentOrder,
            shipperStatus: shipper.status
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 2.1. Lấy tất cả đơn hàng được giao cho shipper
const getAssignedOrders = async (req, res) => {
    try {
        // Lấy shipper ID từ token (đã được middleware auth xử lý)
        const shipperId = req.user?.id;

        if (!shipperId) {
            return res.json({ success: false, message: "Không tìm thấy thông tin shipper" });
        }

        // Tìm tất cả đơn hàng được giao cho shipper này
        const orders = await orderModel.find({ 
            assignedShipper: shipperId,
            status: { $in: ['Được gán', 'Đã gán shipper', 'Packing', 'Shipped', 'Out for delivery', 'Đang chuẩn bị', 'Đang giao', 'Đã giao', 'Delivered'] }
        })
        .populate('userId', 'name phone email')
        .populate('items.productId', 'name images price')
        .sort({ date: -1 }); // Sắp xếp theo ngày mới nhất

        res.json({ 
            success: true, 
            orders: orders || [],
            message: `Tìm thấy ${orders.length} đơn hàng`
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 3. Cập nhật trạng thái đơn hàng bởi shipper
const updateOrderStatusByShipper = async (req, res) => {
    try {
        const shipperId = req.user?.id; // From middleware
        const { orderId, status, notes, location } = req.body;

        if (!shipperId || !orderId || !status) {
            return res.json({ success: false, message: "Thiếu thông tin bắt buộc" });
        }

        const validStatuses = [
            'Được gán',
            'Đang giao', 
            'Đã giao',
            'đã nhận đơn', 
            'đang trên đường', 
            'đã đến nơi', 
            'đã giao thành công', 
            'khách hàng không có mặt',
            'địa chỉ sai',
            'giao hàng thất bại'
        ];

        if (!validStatuses.includes(status)) {
            return res.json({ success: false, message: "Trạng thái không hợp lệ" });
        }

        const shipper = await shipperModel.findById(shipperId);
        const order = await orderModel.findById(orderId);

        if (!shipper || !order) {
            return res.json({ success: false, message: "Không tìm thấy shipper hoặc đơn hàng" });
        }

        // Kiểm tra shipper có được gán đơn này không
        if (!order.assignedShipper || order.assignedShipper.toString() !== shipperId) {
            return res.json({ 
                success: false, 
                message: "Bạn không được gán giao đơn hàng này" 
            });
        }

        // Map status to standard format
        let newOrderStatus = status;
        switch (status) {
            case 'đã nhận đơn':
                newOrderStatus = 'Đang giao';
                break;
            case 'đang trên đường':
                newOrderStatus = 'Đang giao';
                break;
            case 'đã đến nơi':
                newOrderStatus = 'Đang giao';
                break;
            case 'đã giao thành công':
                newOrderStatus = 'Đã giao';
                // Cập nhật lịch sử giao hàng
                shipper.deliveryHistory.push({
                    orderId: orderId,
                    deliveredAt: new Date(),
                    status: 'đã giao thành công',
                    notes: notes || ''
                });
                // Đặt lại trạng thái shipper về rảnh
                shipper.status = 'rảnh';
                shipper.currentOrder = null;
                break;
            case 'khách hàng không có mặt':
                newOrderStatus = 'Khách không có mặt';
                break;
            case 'địa chỉ sai':
                newOrderStatus = 'Địa chỉ sai';
                break;
            case 'giao hàng thất bại':
                newOrderStatus = 'Giao hàng thất bại';
                // Cập nhật lịch sử thất bại
                shipper.deliveryHistory.push({
                    orderId: orderId,
                    deliveredAt: new Date(),
                    status: 'thất bại',
                    notes: notes || ''
                });
                // Đặt lại trạng thái shipper về rảnh
                shipper.status = 'rảnh';
                shipper.currentOrder = null;
                break;
        }

        // Handle status updates for dashboard
        if (status === 'Đang giao') {
            shipper.status = 'đang giao';
            shipper.currentOrder = orderId;
        } else if (status === 'Đã giao') {
            // Cập nhật lịch sử giao hàng
            shipper.deliveryHistory.push({
                orderId: orderId,
                deliveredAt: new Date(),
                status: 'thành công',
                notes: notes || ''
            });
            // Đặt lại trạng thái shipper
            shipper.status = 'rảnh';
            shipper.currentOrder = null;
        }

        order.status = newOrderStatus;
        
        // Cập nhật vị trí nếu có
        if (location && order.shippingInfo) {
            order.shippingInfo.currentLocation = {
                latitude: location.latitude,
                longitude: location.longitude,
                updatedAt: new Date()
            };
        }

        await Promise.all([order.save(), shipper.save()]);

        res.json({ 
            success: true, 
            message: `Đã cập nhật trạng thái: ${status}`,
            newStatus: newOrderStatus,
            shipperStatus: shipper.status
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 4. Lấy lịch sử giao hàng của shipper
const getMyDeliveryHistory = async (req, res) => {
    try {
        const { shipperId } = req.params;
        const { limit = 10, page = 1 } = req.query;

        if (!shipperId) {
            return res.json({ success: false, message: "ID shipper là bắt buộc" });
        }

        const shipper = await shipperModel.findById(shipperId)
            .populate({
                path: 'deliveryHistory.orderId',
                select: 'amount address date status',
                options: { sort: { date: -1 } }
            });

        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        // Phân trang
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        const history = shipper.deliveryHistory
            .sort((a, b) => new Date(b.deliveredAt) - new Date(a.deliveredAt))
            .slice(startIndex, endIndex);

        res.json({ 
            success: true, 
            history,
            total: shipper.deliveryHistory.length,
            currentPage: parseInt(page),
            totalPages: Math.ceil(shipper.deliveryHistory.length / limit)
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 5. Thống kê cá nhân của shipper
const getMyStats = async (req, res) => {
    try {
        const { shipperId } = req.params;

        if (!shipperId) {
            return res.json({ success: false, message: "ID shipper là bắt buộc" });
        }

        const shipper = await shipperModel.findById(shipperId);
        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        const totalDeliveries = shipper.deliveryHistory.length;
        const successfulDeliveries = shipper.deliveryHistory.filter(
            h => h.status === 'đã giao thành công'
        ).length;
        const failedDeliveries = totalDeliveries - successfulDeliveries;

        // Thống kê theo tháng này
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const thisMonthDeliveries = shipper.deliveryHistory.filter(
            h => new Date(h.deliveredAt) >= startOfMonth
        );

        res.json({
            success: true,
            stats: {
                totalDeliveries,
                successfulDeliveries,
                failedDeliveries,
                successRate: totalDeliveries > 0 ? 
                    Math.round((successfulDeliveries / totalDeliveries) * 100) : 0,
                thisMonth: {
                    total: thisMonthDeliveries.length,
                    successful: thisMonthDeliveries.filter(h => h.status === 'đã giao thành công').length
                },
                currentStatus: shipper.status,
                joinedDate: shipper.createdAt
            }
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// ========== API CHO ADMIN QUẢN LÝ SHIPPER ==========

// Tạo tài khoản shipper mới (Admin only)
const createShipperAccount = async (req, res) => {
    try {
        const { name, phone, email, password, address } = req.body;

        // Validation
        if (!name || !phone || !email || !password) {
            return res.json({ 
                success: false, 
                message: "Vui lòng điền đầy đủ thông tin: tên, số điện thoại, email, mật khẩu" 
            });
        }

        // Kiểm tra email và phone có tồn tại chưa
        const existingShipper = await shipperModel.findOne({
            $or: [{ email }, { phone }]
        });

        if (existingShipper) {
            return res.json({ 
                success: false, 
                message: "Email hoặc số điện thoại đã được sử dụng" 
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Tạo shipper mới
        const newShipper = new shipperModel({
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            address: address?.trim() || '',
            status: 'rảnh'
        });

        await newShipper.save();

        res.json({
            success: true,
            message: "Tạo tài khoản shipper thành công",
            shipper: {
                _id: newShipper._id,
                name: newShipper.name,
                phone: newShipper.phone,
                email: newShipper.email,
                address: newShipper.address,
                status: newShipper.status,
                createdAt: newShipper.createdAt
            }
        });

    } catch (error) {
        console.error('Error creating shipper account:', error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
};

// Lấy danh sách tất cả shipper (Admin only)
const getAllShippers = async (req, res) => {
    try {
        const shippers = await shipperModel.find({})
            .populate('currentOrder', 'amount address status')
            .sort({ createdAt: -1 });

        const shippersWithStats = shippers.map(shipper => ({
            _id: shipper._id,
            name: shipper.name,
            phone: shipper.phone,
            email: shipper.email,
            address: shipper.address,
            status: shipper.status,
            currentOrder: shipper.currentOrder,
            totalDeliveries: shipper.deliveryHistory.length,
            successfulDeliveries: shipper.deliveryHistory.filter(h => h.status === 'đã giao thành công').length,
            createdAt: shipper.createdAt,
            updatedAt: shipper.updatedAt
        }));

        res.json({
            success: true,
            shippers: shippersWithStats
        });

    } catch (error) {
        console.error('Error getting shippers:', error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
};

// Cập nhật thông tin shipper (Admin only)
const updateShipperAccount = async (req, res) => {
    try {
        const { shipperId } = req.params;
        const { name, phone, email, address, password } = req.body;

        const shipper = await shipperModel.findById(shipperId);
        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        // Kiểm tra email và phone có bị trùng với shipper khác không
        if (email && email !== shipper.email) {
            const existingEmail = await shipperModel.findOne({ 
                email: email.trim().toLowerCase(),
                _id: { $ne: shipperId }
            });
            if (existingEmail) {
                return res.json({ success: false, message: "Email đã được sử dụng bởi shipper khác" });
            }
        }

        if (phone && phone !== shipper.phone) {
            const existingPhone = await shipperModel.findOne({ 
                phone: phone.trim(),
                _id: { $ne: shipperId }
            });
            if (existingPhone) {
                return res.json({ success: false, message: "Số điện thoại đã được sử dụng bởi shipper khác" });
            }
        }

        // Cập nhật thông tin
        const updateData = {};
        if (name) updateData.name = name.trim();
        if (phone) updateData.phone = phone.trim();
        if (email) updateData.email = email.trim().toLowerCase();
        if (address !== undefined) updateData.address = address.trim();

        // Cập nhật password nếu có
        if (password) {
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(password, salt);
        }

        const updatedShipper = await shipperModel.findByIdAndUpdate(
            shipperId,
            updateData,
            { new: true }
        ).select('-password');

        res.json({
            success: true,
            message: "Cập nhật thông tin shipper thành công",
            shipper: updatedShipper
        });

    } catch (error) {
        console.error('Error updating shipper:', error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
};

// Xóa tài khoản shipper (Admin only)
const deleteShipperAccount = async (req, res) => {
    try {
        const { shipperId } = req.params;

        const shipper = await shipperModel.findById(shipperId);
        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        // Kiểm tra xem shipper có đang giao đơn hàng không
        if (shipper.status === 'đang giao' && shipper.currentOrder) {
            return res.json({
                success: false,
                message: "Không thể xóa shipper đang giao hàng. Vui lòng chờ hoàn thành đơn hàng."
            });
        }

        // Kiểm tra có đơn hàng nào đang được gán cho shipper này không
        const assignedOrders = await orderModel.find({
            assignedShipper: shipperId,
            status: { $in: ['Được gán', 'Đang giao', 'Packing', 'Shipped', 'Out for delivery', 'Đang chuẩn bị'] }
        });

        if (assignedOrders.length > 0) {
            return res.json({
                success: false,
                message: `Không thể xóa shipper có ${assignedOrders.length} đơn hàng đang xử lý. Vui lòng hoàn thành hoặc hủy gán các đơn hàng trước.`
            });
        }

        // Lưu thông tin shipper trước khi xóa để log
        const shipperInfo = {
            name: shipper.name,
            phone: shipper.phone,
            email: shipper.email,
            totalDeliveries: shipper.deliveryHistory.length
        };

        await shipperModel.findByIdAndDelete(shipperId);

        res.json({
            success: true,
            message: `Đã xóa tài khoản shipper "${shipperInfo.name}" thành công`,
            deletedShipper: shipperInfo
        });

    } catch (error) {
        console.error('Error deleting shipper:', error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
};

// Gán đơn hàng cho shipper (Admin only)
const assignOrderToShipper = async (req, res) => {
    try {
        const { orderId, shipperId } = req.body;

        if (!orderId || !shipperId) {
            return res.json({ success: false, message: "Thiếu thông tin orderId hoặc shipperId" });
        }

        // Kiểm tra đơn hàng
        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.json({ success: false, message: "Không tìm thấy đơn hàng" });
        }

        if (order.assignedShipper) {
            return res.json({ success: false, message: "Đơn hàng đã được gán shipper" });
        }

        // Kiểm tra shipper
        const shipper = await shipperModel.findById(shipperId);
        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        if (shipper.status !== 'rảnh') {
            return res.json({ success: false, message: "Shipper đang bận, không thể gán đơn hàng" });
        }

        // Gán đơn hàng
        order.assignedShipper = shipperId;
        order.status = 'Đã gán shipper';
        
        // Đảm bảo có đầy đủ trường required cho validation
        if (!order.finalAmount) {
            order.finalAmount = order.amount;
        }
        if (!order.originalAmount) {
            order.originalAmount = order.amount;
        }
        
        await order.save();

        // Cập nhật trạng thái shipper
        shipper.status = 'đang giao';
        shipper.currentOrder = orderId;
        await shipper.save();

        res.json({
            success: true,
            message: "Gán đơn hàng thành công",
            order: order,
            shipper: shipper
        });

    } catch (error) {
        console.error('Error assigning order:', error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
};

// ========== SHIPPER DASHBOARD FUNCTIONS ==========

// Get dashboard data for shipper
const getShipperDashboard = async (req, res) => {
    try {
        const shipperId = req.user.id; // From shipperAuth middleware
        
        const shipper = await shipperModel.findById(shipperId)
            .populate({
                path: 'currentOrder',
                select: 'amount address status date items paymentMethod userId',
                populate: {
                    path: 'userId',
                    select: 'name phone'
                }
            })
            .select('-password');

        if (!shipper) {
            return res.json({ success: false, message: "Shipper không tồn tại" });
        }

        // Get all orders assigned to this shipper
        const allOrders = await orderModel.find({
            assignedShipper: shipperId
        });

        // Calculate stats from actual orders
        const deliveredOrders = allOrders.filter(order => 
            ['Đã giao', 'Delivered', 'Shipped', 'Đã giao shipper'].includes(order.status)
        );
        
        const totalDeliveries = deliveredOrders.length;
        
        const todayDeliveries = deliveredOrders.filter(order => {
            const today = new Date();
            const orderDate = new Date(order.updatedAt);
            return orderDate.toDateString() === today.toDateString();
        }).length;

        const pendingOrders = allOrders.filter(order => 
            ['Được gán', 'Đang giao', 'Packing', 'Shipped', 'Out for delivery'].includes(order.status)
        ).length;

        // Calculate earnings from delivered orders
        const earnings = deliveredOrders.reduce((total, order) => {
            return total + (order.amount || 0) * 0.05; // 5% commission
        }, 0);

        const stats = {
            totalDeliveries,
            todayDeliveries,
            pendingOrders,
            earnings
        };

        // If shipper doesn't have currentOrder but has assigned orders, get the first one
        let currentOrder = shipper.currentOrder;
        if (!currentOrder && allOrders.length > 0) {
            const firstPendingOrder = allOrders.find(order => 
                ['Được gán', 'Đang giao'].includes(order.status)
            );
            if (firstPendingOrder) {
                // Populate the order details
                currentOrder = await orderModel.findById(firstPendingOrder._id)
                    .populate('userId', 'name phone');
                
                // Update shipper's currentOrder
                shipper.currentOrder = firstPendingOrder._id;
                await shipper.save();
            }
        }

        res.json({
            success: true,
            shipperData: shipper,
            currentOrder: currentOrder,
            stats,
            allOrders: allOrders.length // Debug info
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// Update shipper profile
const updateShipperProfile = async (req, res) => {
    try {
        const shipperId = req.user.id; // From shipperAuth middleware
        const { name, phone, email } = req.body;

        // Validation
        if (!name || !phone || !email) {
            return res.json({ success: false, message: "Vui lòng điền đầy đủ thông tin" });
        }

        // Check if email/phone already exists (excluding current shipper)
        const existingShipper = await shipperModel.findOne({
            _id: { $ne: shipperId },
            $or: [{ email }, { phone }]
        });

        if (existingShipper) {
            return res.json({ success: false, message: "Email hoặc số điện thoại đã được sử dụng" });
        }

        // Update shipper
        const updatedShipper = await shipperModel.findByIdAndUpdate(
            shipperId,
            { name: name.trim(), phone: phone.trim(), email: email.trim().toLowerCase() },
            { new: true }
        ).select('-password');

        res.json({
            success: true,
            message: "Cập nhật thông tin thành công",
            shipper: updatedShipper
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// ========== THÊM HÀM MỚI CHO ADMIN ==========

// Lấy lịch sử giao hàng của shipper (Admin only)
const getShipperDeliveryHistory = async (req, res) => {
    try {
        const { shipperId } = req.params;
        const { limit = 20, page = 1 } = req.query;

        if (!shipperId) {
            return res.json({ success: false, message: "ID shipper là bắt buộc" });
        }

        const shipper = await shipperModel.findById(shipperId)
            .populate({
                path: 'deliveryHistory.orderId',
                select: 'amount address date status items paymentMethod',
                populate: {
                    path: 'userId',
                    select: 'name phone email'
                }
            });

        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        // Phân trang lịch sử
        const startIndex = (page - 1) * parseInt(limit);
        const endIndex = startIndex + parseInt(limit);
        const history = shipper.deliveryHistory
            .sort((a, b) => new Date(b.deliveredAt) - new Date(a.deliveredAt))
            .slice(startIndex, endIndex);

        // Tính thống kê
        const totalDeliveries = shipper.deliveryHistory.length;
        const successfulDeliveries = shipper.deliveryHistory.filter(
            h => h.status === 'đã giao thành công'
        ).length;
        const failedDeliveries = totalDeliveries - successfulDeliveries;

        res.json({
            success: true,
            shipper: {
                _id: shipper._id,
                name: shipper.name,
                phone: shipper.phone,
                email: shipper.email,
                status: shipper.status,
                currentOrder: shipper.currentOrder
            },
            history: history.map(item => ({
                _id: item._id,
                orderId: item.orderId,
                deliveredAt: item.deliveredAt,
                status: item.status,
                notes: item.notes,
                orderDetails: item.orderId ? {
                    id: item.orderId._id,
                    amount: item.orderId.amount,
                    address: item.orderId.address,
                    date: item.orderId.date,
                    status: item.orderId.status,
                    customer: item.orderId.userId ? {
                        name: item.orderId.userId.name,
                        phone: item.orderId.userId.phone,
                        email: item.orderId.userId.email
                    } : null
                } : null
            })),
            statistics: {
                totalDeliveries,
                successfulDeliveries,
                failedDeliveries,
                successRate: totalDeliveries > 0 ?
                    Math.round((successfulDeliveries / totalDeliveries) * 100) : 0
            },
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalDeliveries / limit),
                totalItems: totalDeliveries,
                hasNext: endIndex < totalDeliveries,
                hasPrev: page > 1
            }
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

export {
    shipperLogin,
    getCurrentOrder,
    updateOrderStatusByShipper,
    getMyDeliveryHistory,
    getMyStats,
    getAssignedOrders,
    getShipperDashboard,
    updateShipperProfile,
    // Admin functions
    createShipperAccount,
    getAllShippers,
    updateShipperAccount,
    deleteShipperAccount,
    assignOrderToShipper,
    // New admin function for shipper history
    getShipperDeliveryHistory
}
