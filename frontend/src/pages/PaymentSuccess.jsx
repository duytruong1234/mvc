import React, { useEffect, useState, useContext } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'
import { toast } from 'react-toastify'
import axios from 'axios'

const PaymentSuccess = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { backendUrl, token } = useContext(ShopContext)
  const [orderDetails, setOrderDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [countdown, setCountdown] = useState(10)

  useEffect(() => {
    const verifyPaymentAndFetchOrder = async (orderId) => {
      try {
        // First verify the payment
        if (orderId && token) {
          const verifyResponse = await axios.post(
            backendUrl + '/api/order/verify', 
            {
              orderId,
              paymentStatus: 'success'
            },
            { headers: { token } }
          );
          
          if (verifyResponse.data.success) {
            console.log('Payment verified successfully');
            // Xóa giỏ hàng sau khi xác nhận thanh toán thành công
            if (location.state?.clearCart) {
              location.state.clearCart();
            }
          } else {
            console.log('Payment verification failed:', verifyResponse.data.message);
          }
        }

        // Then fetch order details
        const response = await fetch(`${backendUrl}/api/payment/status/${orderId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            setOrderDetails(data.data)
          }
        }
      } catch (error) {
        console.error('Error in verify/fetch process:', error)
      } finally {
        setLoading(false)
      }
    }

    // Try to get order info from multiple sources
    const urlParams = new URLSearchParams(location.search)
    const orderId = urlParams.get('orderId') || urlParams.get('order_id')
    const success = urlParams.get('success')

    // Get order details from state if passed from payment page
    const stateOrderDetails = location.state?.orderDetails

    if (stateOrderDetails) {
      setOrderDetails(stateOrderDetails)
      setLoading(false)
    } else if (orderId) {
      verifyPaymentAndFetchOrder(orderId)
    } else {
      setLoading(false)
    }

    // Show success toast
    if (success !== 'false') {
      toast.success('🎉 Thanh toán thành công!', {
        position: "top-center",
        autoClose: 4000
      })
    }

    // Countdown timer
    const countdownTimer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownTimer)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    // Auto redirect after countdown
    const redirectTimer = setTimeout(() => {
      navigate('/orders')
    }, 10000)

    return () => {
      clearInterval(countdownTimer)
      clearTimeout(redirectTimer)
    }
  }, [location.search, location.state, navigate, backendUrl, token])

  const handleViewOrders = () => {
    navigate('/orders')
  }

  const handleContinueShopping = () => {
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Progress Steps - ở đầu trang như PlaceOrder */}
        <div className='mb-8'>
          <div className='flex items-center justify-center space-x-3 mb-6'>
            <div className='flex items-center'>
              <div className='w-7 h-7 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-semibold'>✓</div>
              <span className='ml-2 text-xs font-medium text-green-600'>Giỏ hàng</span>
            </div>
            <div className='w-4 h-px bg-green-600'></div>
            <div className='flex items-center'>
              <div className='w-7 h-7 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-semibold'>✓</div>
              <span className='ml-2 text-xs font-medium text-green-600'>Thanh toán</span>
            </div>
            <div className='w-4 h-px bg-green-600'></div>
            <div className='flex items-center'>
              <div className='w-7 h-7 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-semibold'>✓</div>
              <span className='ml-2 text-xs font-medium text-green-600'>Thanh toán thành công</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex items-center justify-center">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">

            {/* Success Icon */}
        <div className="mb-6">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        {/* Success Message */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Thanh toán thành công!
          </h1>
          <p className="text-gray-600 text-sm leading-relaxed">
            Đơn hàng của bạn đã được xác nhận và đang được xử lý.
          </p>
        </div>

        {/* Order Details */}
        {loading ? (
          <div className="mb-8 p-6 bg-gray-50 rounded-xl">
            <div className="animate-pulse space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto"></div>
            </div>
          </div>
        ) : orderDetails ? (
          <div className="mb-8 p-6 bg-gray-50 rounded-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Chi tiết đơn hàng
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Mã đơn hàng:</span>
                <span className="font-medium text-gray-900">
                  #{orderDetails.orderId || orderDetails._id?.slice(-8)}
                </span>
              </div>
              {orderDetails.amount && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Tổng tiền:</span>
                  <span className="font-medium text-green-600">
                    {new Intl.NumberFormat('vi-VN').format(orderDetails.amount)}₫
                  </span>
                </div>
              )}
              {orderDetails.paymentMethod && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Phương thức:</span>
                  <span className="font-medium text-gray-900">
                    {orderDetails.paymentMethod}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Thời gian:</span>
                <span className="font-medium text-gray-900">
                  {new Date().toLocaleString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-8 p-6 bg-blue-50 rounded-xl">
            <div className="text-center">
              <div className="text-blue-600 mb-2">
                <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                Đơn hàng đã được tạo
              </h3>
              <p className="text-blue-700 text-sm">
                Chi tiết đơn hàng sẽ được hiển thị trong trang "Đơn hàng của tôi"
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3 mb-6">
          <button
            onClick={handleViewOrders}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            Xem đơn hàng của tôi
          </button>

          <button
            onClick={handleContinueShopping}
            className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-xl font-medium hover:bg-gray-200 transition-colors"
          >
            Tiếp tục mua sắm
          </button>
        </div>

        {/* Countdown Timer */}
        {countdown > 0 && (
          <div className="text-center text-sm text-gray-500">
            Tự động chuyển hướng sau {countdown} giây
          </div>
        )}

        {/* Support Info */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="text-center text-xs text-gray-500">
            Cần hỗ trợ? Liên hệ: <span className="font-medium text-blue-600">1900-XXXX</span>
          </div>
        </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default PaymentSuccess