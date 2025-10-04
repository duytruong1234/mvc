import shipperModel from "../models/shipperModel.js";
import orderModel from "../models/orderModel.js";

// ========== QUẢN LÝ THÔNG TIN SHIPPER ==========

// 1. Thêm shipper mới với validation đầy đủ
const addShipper = async (req, res) => {
    try {
        const { name, phone } = req.body;

        // Validation input
        if (!name || !phone) {
            return res.json({ success: false, message: "Vui lòng nhập đầy đủ thông tin" });
        }

        // Kiểm tra số điện thoại đã tồn tại
        const existingShipper = await shipperModel.findOne({ phone });
        if (existingShipper) {
            return res.json({ success: false, message: "Số điện thoại đã được sử dụng bởi shipper khác" });
        }

        const newShipper = new shipperModel({
            name: name.trim(),
            phone: phone.trim(),
            status: 'rảnh'
        });

        await newShipper.save();
        
        res.json({ 
            success: true, 
            message: "Thêm shipper thành công", 
            shipper: {
                _id: newShipper._id,
                name: newShipper.name,
                phone: newShipper.phone,
                status: newShipper.status,
                createdAt: newShipper.createdAt
            }
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 2. Cập nhật thông tin shipper
const updateShipper = async (req, res) => {
    try {
        const { shipperId, name, phone } = req.body;

        if (!shipperId) {
            return res.json({ success: false, message: "ID shipper là bắt buộc" });
        }

        const shipper = await shipperModel.findById(shipperId);
        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        // Kiểm tra số điện thoại mới có trùng với shipper khác không
        if (phone && phone !== shipper.phone) {
            const existingShipper = await shipperModel.findOne({ 
                phone: phone, 
                _id: { $ne: shipperId } 
            });
            if (existingShipper) {
                return res.json({ success: false, message: "Số điện thoại đã được sử dụng" });
            }
        }

        // Cập nhật thông tin
        if (name) shipper.name = name.trim();
        if (phone) shipper.phone = phone.trim();

        await shipper.save();

        res.json({ 
            success: true, 
            message: "Cập nhật thông tin shipper thành công",
            shipper: {
                _id: shipper._id,
                name: shipper.name,
                phone: shipper.phone,
                status: shipper.status
            }
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 3. Lấy danh sách tất cả shipper với thông tin chi tiết
const getAllShippers = async (req, res) => {
    try {
        const shippers = await shipperModel.find({})
            .populate('currentOrder', 'amount address status date')
            .sort({ createdAt: -1 });

        // Tính thống kê cho mỗi shipper
        const shippersWithStats = await Promise.all(
            shippers.map(async (shipper) => {
                const totalDeliveries = shipper.deliveryHistory.length;
                const successfulDeliveries = shipper.deliveryHistory.filter(
                    h => h.status === 'đã giao thành công'
                ).length;
                
                return {
                    _id: shipper._id,
                    name: shipper.name,
                    phone: shipper.phone,
                    status: shipper.status,
                    currentOrder: shipper.currentOrder,
                    totalDeliveries,
                    successfulDeliveries,
                    successRate: totalDeliveries > 0 ? 
                        Math.round((successfulDeliveries / totalDeliveries) * 100) : 0,
                    createdAt: shipper.createdAt
                };
            })
        );

        res.json({ 
            success: true, 
            shippers: shippersWithStats,
            total: shippersWithStats.length,
            available: shippersWithStats.filter(s => s.status === 'rảnh').length,
            busy: shippersWithStats.filter(s => s.status === 'đang giao').length
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 4. Lấy danh sách shipper đang rảnh
const getAvailableShippers = async (req, res) => {
    try {
        const availableShippers = await shipperModel.find({ status: 'rảnh' })
            .select('name phone status')
            .sort({ name: 1 });

        res.json({ 
            success: true, 
            shippers: availableShippers,
            count: availableShippers.length
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 5. Xóa shipper (chỉ khi không đang giao hàng)
const removeShipper = async (req, res) => {
    try {
        const { shipperId } = req.body;

        if (!shipperId) {
            return res.json({ success: false, message: "ID shipper là bắt buộc" });
        }

        const shipper = await shipperModel.findById(shipperId);
        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        // Kiểm tra shipper có đang giao hàng không
        if (shipper.status === 'đang giao') {
            return res.json({ 
                success: false, 
                message: "Không thể xóa shipper đang giao hàng. Vui lòng hoàn thành đơn hàng trước." 
            });
        }

        // Kiểm tra có đơn hàng nào được gán cho shipper này không
        const assignedOrders = await orderModel.find({ 
            assignedShipper: shipperId,
            status: { $in: ['Đang giao hàng', 'Đã xác nhận'] }
        });

        if (assignedOrders.length > 0) {
            return res.json({
                success: false,
                message: "Không thể xóa shipper có đơn hàng đang xử lý"
            });
        }

        await shipperModel.findByIdAndDelete(shipperId);
        
        res.json({ 
            success: true, 
            message: `Đã xóa shipper ${shipper.name} thành công` 
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// ========== PHÂN CÔNG VÀ QUẢN LÝ ĐỀN HÀNG ==========

// 6. Phân công đơn hàng cho shipper
const assignOrderToShipper = async (req, res) => {
    try {
        const { shipperId, orderId } = req.body;

        if (!shipperId || !orderId) {
            return res.json({ success: false, message: "Thiếu thông tin shipperId hoặc orderId" });
        }

        // Kiểm tra shipper
        const shipper = await shipperModel.findById(shipperId);
        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        console.log('🔍 Shipper being assigned:');
        console.log('- ID:', shipper._id);
        console.log('- Name:', shipper.name);
        console.log('- Phone:', shipper.phone);
        console.log('- Status:', shipper.status);

        if (shipper.status !== 'rảnh') {
            return res.json({ 
                success: false, 
                message: `Shipper ${shipper.name} đang bận, không thể nhận đơn mới` 
            });
        }

        // Kiểm tra đơn hàng
        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.json({ success: false, message: "Không tìm thấy đơn hàng" });
        }

        // Kiểm tra trạng thái đơn hàng có thể giao không
        const validStatuses = ['Order Placed', 'Đặt hàng', 'Đã xác nhận'];
        if (!validStatuses.includes(order.status)) {
            return res.json({ 
                success: false, 
                message: "Đơn hàng không ở trạng thái có thể giao" 
            });
        }

        // Kiểm tra đơn hàng đã được gán cho shipper khác chưa
        if (order.assignedShipper && order.assignedShipper.toString() !== shipperId) {
            return res.json({
                success: false,
                message: "Đơn hàng đã được gán cho shipper khác"
            });
        }

        // Thực hiện phân công
        // Cập nhật shipper
        shipper.status = 'đang giao';
        shipper.currentOrder = orderId;
        await shipper.save();

        // Cập nhật đơn hàng
        order.status = 'Đang giao hàng';
        order.assignedShipper = shipperId;
        
        // Cập nhật thông tin shipping (tạo mới nếu chưa có)
        if (!order.shippingInfo) {
            order.shippingInfo = {};
        }
        order.shippingInfo.shipperId = shipperId;
        order.shippingInfo.assignedAt = new Date();
        order.shippingInfo.deliveryStatus = 'assigned';
        
        await order.save();

        console.log('✅ Order assignment completed:');
        console.log('- Order ID:', orderId);
        console.log('- Shipper ID:', shipperId);
        console.log('- assignedShipper set:', order.assignedShipper ? 'yes' : 'no');
        console.log('- shippingInfo.shipperId set:', order.shippingInfo?.shipperId ? 'yes' : 'no');
        console.log('- Shipper name:', shipper.name);

        res.json({ 
            success: true, 
            message: `Đã gán đơn hàng #${order._id.toString().slice(-6)} cho shipper ${shipper.name}`,
            assignment: {
                shipper: {
                    id: shipper._id,
                    name: shipper.name,
                    phone: shipper.phone
                },
                order: {
                    id: order._id,
                    amount: order.amount,
                    address: order.address,
                    status: order.status
                }
            }
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 7. Cập nhật trạng thái giao hàng
const updateDeliveryStatus = async (req, res) => {
    try {
        const { shipperId, orderId, deliveryStatus, notes } = req.body;

        if (!shipperId || !orderId || !deliveryStatus) {
            return res.json({ success: false, message: "Thiếu thông tin bắt buộc" });
        }

        const validStatuses = ['đã giao thành công', 'thất bại', 'khách hàng không có mặt', 'địa chỉ sai'];
        if (!validStatuses.includes(deliveryStatus)) {
            return res.json({ success: false, message: "Trạng thái giao hàng không hợp lệ" });
        }

        const shipper = await shipperModel.findById(shipperId);
        const order = await orderModel.findById(orderId);

        if (!shipper || !order) {
            return res.json({ success: false, message: "Không tìm thấy shipper hoặc đơn hàng" });
        }

        // Kiểm tra shipper có đang giao đơn này không
        if (shipper.currentOrder?.toString() !== orderId) {
            return res.json({ 
                success: false, 
                message: "Shipper không được gán giao đơn hàng này" 
            });
        }

        // Cập nhật lịch sử giao hàng của shipper
        shipper.deliveryHistory.push({
            orderId: orderId,
            deliveredAt: new Date(),
            status: deliveryStatus,
            notes: notes || ''
        });

        // Cập nhật trạng thái đơn hàng
        let newOrderStatus;
        switch (deliveryStatus) {
            case 'đã giao thành công':
                newOrderStatus = 'Đã giao hàng';
                break;
            case 'thất bại':
                newOrderStatus = 'Giao hàng thất bại';
                break;
            case 'khách hàng không có mặt':
                newOrderStatus = 'Khách không có mặt';
                break;
            case 'địa chỉ sai':
                newOrderStatus = 'Địa chỉ sai';
                break;
            default:
                newOrderStatus = 'Giao hàng thất bại';
        }

        order.status = newOrderStatus;
        
        // Cập nhật shipping info nếu có
        if (order.shippingInfo) {
            order.shippingInfo.deliveredAt = new Date();
            order.shippingInfo.deliveryStatus = deliveryStatus === 'đã giao thành công' ? 'delivered' : 'failed';
        }

        await order.save();

        // Chỉ đặt lại trạng thái shipper về rảnh nếu giao thành công hoặc thất bại cuối cùng
        if (['đã giao thành công', 'thất bại'].includes(deliveryStatus)) {
            shipper.status = 'rảnh';
            shipper.currentOrder = null;
        }

        await shipper.save();

        res.json({ 
            success: true, 
            message: `Đã cập nhật trạng thái giao hàng: ${deliveryStatus}`,
            result: {
                orderStatus: newOrderStatus,
                shipperStatus: shipper.status,
                deliveryTime: new Date()
            }
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// 8. Hủy phân công đơn hàng (trả shipper về rảnh)
const unassignOrder = async (req, res) => {
    try {
        const { shipperId, orderId, reason } = req.body;

        if (!shipperId || !orderId) {
            return res.json({ success: false, message: "Thiếu thông tin shipperId hoặc orderId" });
        }

        const shipper = await shipperModel.findById(shipperId);
        const order = await orderModel.findById(orderId);

        if (!shipper || !order) {
            return res.json({ success: false, message: "Không tìm thấy shipper hoặc đơn hàng" });
        }

        // Kiểm tra shipper có đang giao đơn này không
        if (shipper.currentOrder?.toString() !== orderId) {
            return res.json({ 
                success: false, 
                message: "Shipper không được gán giao đơn hàng này" 
            });
        }

        // Cập nhật shipper về trạng thái rảnh
        shipper.status = 'rảnh';
        shipper.currentOrder = null;
        await shipper.save();

        // Cập nhật đơn hàng về trạng thái chờ gán lại
        order.status = 'Đã xác nhận';
        order.assignedShipper = null;
        
        if (order.shippingInfo) {
            order.shippingInfo.shipperId = null;
            order.shippingInfo.assignedAt = null;
            order.shippingInfo.deliveryStatus = 'pending';
        }
        
        await order.save();

        res.json({ 
            success: true, 
            message: `Đã hủy phân công đơn hàng. Shipper ${shipper.name} đã sẵn sàng nhận đơn mới`,
            reason: reason || 'Không có lý do'
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

// ========== XEM LỊCH SỬ VÀ THỐNG KÊ ==========

// 9. Xem lịch sử giao hàng của shipper
const getShipperHistory = async (req, res) => {
    try {
        const { shipperId } = req.params;
        const { limit = 20, page = 1 } = req.query;

        if (!shipperId) {
            return res.json({ success: false, message: "ID shipper là bắt buộc" });
        }

        const shipper = await shipperModel.findById(shipperId)
            .populate({
                path: 'deliveryHistory.orderId',
                select: 'amount address date status customerName',
                options: { sort: { date: -1 } }
            });

        if (!shipper) {
            return res.json({ success: false, message: "Không tìm thấy shipper" });
        }

        // Phân trang lịch sử
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + parseInt(limit);
        const history = shipper.deliveryHistory
            .sort((a, b) => new Date(b.deliveredAt) - new Date(a.deliveredAt))
            .slice(startIndex, endIndex);

        // Tính thống kê
        const totalDeliveries = shipper.deliveryHistory.length;
        const successfulDeliveries = shipper.deliveryHistory.filter(
            h => h.status === 'đã giao thành công'
        ).length;

        res.json({ 
            success: true, 
            shipper: {
                _id: shipper._id,
                name: shipper.name,
                phone: shipper.phone,
                status: shipper.status,
                currentOrder: shipper.currentOrder
            },
            history,
            statistics: {
                totalDeliveries,
                successfulDeliveries,
                failedDeliveries: totalDeliveries - successfulDeliveries,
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

// 10. Thống kê tổng quan hệ thống shipper
const getShipperStats = async (req, res) => {
    try {
        const totalShippers = await shipperModel.countDocuments();
        const availableShippers = await shipperModel.countDocuments({ status: 'rảnh' });
        const busyShippers = await shipperModel.countDocuments({ status: 'đang giao' });

        // Thống kê đơn hàng đang giao
        const ordersInDelivery = await orderModel.countDocuments({ 
            status: 'Đang giao hàng' 
        });

        // Top shipper theo số đơn giao thành công
        const topShippers = await shipperModel.aggregate([
            {
                $project: {
                    name: 1,
                    phone: 1,
                    status: 1,
                    totalDeliveries: { $size: '$deliveryHistory' },
                    successfulDeliveries: {
                        $size: {
                            $filter: {
                                input: '$deliveryHistory',
                                as: 'delivery',
                                cond: { $eq: ['$$delivery.status', 'đã giao thành công'] }
                            }
                        }
                    }
                }
            },
            {
                $sort: { successfulDeliveries: -1 }
            },
            {
                $limit: 5
            }
        ]);

        // Thống kê giao hàng theo ngày (7 ngày gần nhất)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentDeliveries = await orderModel.aggregate([
            {
                $match: {
                    status: 'Đã giao hàng',
                    updatedAt: { $gte: sevenDaysAgo }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        res.json({
            success: true,
            stats: {
                totalShippers,
                availableShippers,
                busyShippers,
                ordersInDelivery,
                utilizationRate: totalShippers > 0 ? 
                    Math.round((busyShippers / totalShippers) * 100) : 0
            },
            topShippers,
            recentDeliveries
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Lỗi server: " + error.message });
    }
}

export {
    // Quản lý shipper
    addShipper,
    updateShipper,
    getAllShippers,
    getAvailableShippers,
    removeShipper,
    
    // Phân công và quản lý đơn hàng
    assignOrderToShipper,
    updateDeliveryStatus,
    unassignOrder,
    
    // Lịch sử và thống kê
    getShipperHistory,
    getShipperStats
}
