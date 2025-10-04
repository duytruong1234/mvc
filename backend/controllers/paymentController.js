import orderModel from '../models/orderModel.js'

// API để kiểm tra trạng thái thanh toán
const checkPaymentStatus = async (req, res) => {
    try {
        const { orderId } = req.params

        const order = await orderModel.findById(orderId)
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            })
        }

        res.json({
            success: true,
            data: {
                orderId: order._id,
                payment: order.payment,
                paymentMethod: order.paymentMethod
            }
        })

    } catch (error) {
        console.error('Check payment status error:', error)
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
}

export {
    checkPaymentStatus
}