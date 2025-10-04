import React, { useEffect, useState, useContext } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'
import { toast } from 'react-toastify'

const PaymentFailed = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { token } = useContext(ShopContext)
  const [errorDetails, setErrorDetails] = useState(null)

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search)
    const orderId = urlParams.get('orderId')
    const responseCode = urlParams.get('code')
    const error = urlParams.get('error')

    let errorMessage = 'Thanh toán thất bại'
    let errorDetail = ''

    if (error) {
      switch (error) {
        case 'invalid_signature':
          errorMessage = 'Lỗi xác thực thanh toán'
          errorDetail = 'Chữ ký không hợp lệ'
          break
        case 'update_failed':
          errorMessage = 'Lỗi cập nhật đơn hàng'
          errorDetail = 'Không thể cập nhật trạng thái đơn hàng'
          break
        case 'server_error':
          errorMessage = 'Lỗi hệ thống'
          errorDetail = 'Vui lòng thử lại sau'
          break
        default:
          errorMessage = 'Có lỗi xảy ra'
          errorDetail = error
      }
    } else if (responseCode) {
      switch (responseCode) {
        case '24':
          errorMessage = 'Giao dịch bị hủy'
          errorDetail = 'Bạn đã hủy giao dịch thanh toán'
          break
        case '09':
          errorMessage = 'Thẻ chưa đăng ký Internet Banking'
          errorDetail = 'Vui lòng đăng ký dịch vụ Internet Banking'
          break
        case '10':
          errorMessage = 'Xác thực thông tin thẻ thất bại'
          errorDetail = 'Vui lòng kiểm tra lại thông tin thẻ'
          break
        case '11':
          errorMessage = 'Thẻ đã hết hạn'
          errorDetail = 'Vui lòng sử dụng thẻ khác'
          break
        case '12':
          errorMessage = 'Thẻ bị khóa'
          errorDetail = 'Vui lòng liên hệ ngân hàng để mở khóa'
          break
        case '51':
          errorMessage = 'Tài khoản không đủ số dư'
          errorDetail = 'Vui lòng kiểm tra số dư tài khoản'
          break
        case '65':
          errorMessage = 'Tài khoản đã vượt quá hạn mức'
          errorDetail = 'Vui lòng liên hệ ngân hàng'
          break
        default:
          errorMessage = 'Thanh toán thất bại'
          errorDetail = `Mã lỗi: ${responseCode}`
      }
    }

    setErrorDetails({
      orderId,
      errorMessage,
      errorDetail,
      responseCode,
      error
    })

    // Show error toast
    toast.error(errorMessage, {
      position: "top-center",
      autoClose: 5000
    })

    // Auto redirect after 10 seconds
    const timer = setTimeout(() => {
      navigate('/cart')
    }, 10000)

    return () => clearTimeout(timer)
  }, [location.search, navigate])

  const handleRetryPayment = () => {
    navigate('/place-order')
  }

  const handleBackToCart = () => {
    navigate('/cart')
  }

  const handleContactSupport = () => {
    // You can implement contact support functionality here
    toast.info('Vui lòng liên hệ hotline: 1900-xxx-xxx', {
      position: "top-center",
      autoClose: 5000
    })
  }

  if (!token) {
    navigate('/auth/login')
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-red-100 to-red-200 flex items-center justify-center p-4 sm:p-6 lg:p-8 xl:p-12 relative overflow-hidden">
      {/* Animated background elements - optimized for 1920x1080 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-16 -right-16 sm:-top-32 sm:-right-32 lg:-top-40 lg:-right-40 xl:-top-48 xl:-right-48 w-32 h-32 sm:w-64 sm:h-64 lg:w-72 lg:h-72 xl:w-80 xl:h-80 bg-gradient-to-br from-red-200/30 to-red-300/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-16 -left-16 sm:-bottom-32 sm:-left-32 lg:-bottom-40 lg:-left-40 xl:-bottom-48 xl:-left-48 w-32 h-32 sm:w-64 sm:h-64 lg:w-72 lg:h-72 xl:w-80 xl:h-80 bg-gradient-to-br from-red-300/30 to-red-400/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 sm:w-80 sm:h-80 lg:w-96 lg:h-96 xl:w-[28rem] xl:h-[28rem] bg-gradient-to-br from-red-100/20 to-red-200/20 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-xl p-6 sm:p-8 lg:p-10 xl:p-12 max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl w-full text-center relative z-10 border border-white/20">

        {/* Decorative elements - optimized for 1920x1080 */}
        <div className="absolute top-0 right-0 w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 xl:w-24 xl:h-24 bg-gradient-to-br from-red-100 to-red-200 rounded-full -translate-y-6 translate-x-6 opacity-50"></div>
        <div className="absolute bottom-0 left-0 w-10 h-10 sm:w-12 sm:h-12 lg:w-16 lg:h-16 xl:w-20 xl:h-20 bg-gradient-to-br from-red-200 to-red-300 rounded-full translate-y-5 -translate-x-5 opacity-50"></div>
        {/* Error Icon - optimized for 1920x1080 */}
        <div className="mb-6 sm:mb-8 relative z-10">
          <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 xl:w-28 xl:h-28 bg-gradient-to-br from-red-400 to-red-500 rounded-full flex items-center justify-center shadow-xl animate-bounce">
            <svg
              className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 xl:w-14 xl:h-14 text-white animate-pulse"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>

          {/* Error particles - optimized for 1920x1080 */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-red-400 text-lg sm:text-xl lg:text-2xl xl:text-3xl animate-ping">❌</div>
            <div className="text-red-500 text-base sm:text-lg lg:text-xl xl:text-2xl animate-ping delay-150 ml-4 sm:ml-6 lg:ml-8 xl:ml-10">⚠️</div>
            <div className="text-red-600 text-sm sm:text-base lg:text-lg xl:text-xl animate-ping delay-300 -ml-6 sm:-ml-8 lg:-ml-10 xl:-ml-12">🚫</div>
            <div className="text-red-700 text-xs sm:text-sm lg:text-base xl:text-lg animate-ping delay-500 -ml-3 sm:-ml-4 lg:-ml-6 xl:-ml-8 mt-3 sm:mt-4 lg:mt-6 xl:mt-8">💥</div>
          </div>
        </div>

        {/* Error Message - optimized for 1920x1080 */}
        <h1 className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold text-gray-800 mb-2 sm:mb-3 relative z-10">
          {errorDetails?.errorMessage || 'Thanh toán thất bại'}
        </h1>
        <p className="text-gray-600 text-sm sm:text-base lg:text-lg xl:text-xl leading-relaxed mb-6 sm:mb-8 relative z-10 px-2 sm:px-0">
          {errorDetails?.errorDetail || 'Có lỗi xảy ra trong quá trình thanh toán.'}
        </p>

        {/* Error Details - optimized for 1920x1080 */}
        {errorDetails && (
          <div className="mb-6 sm:mb-8 p-4 sm:p-6 lg:p-8 xl:p-10 bg-gradient-to-r from-red-50 to-red-100 rounded-xl sm:rounded-2xl border-2 border-red-200/50 shadow-inner relative z-10">
            <div className="text-xs sm:text-sm lg:text-base xl:text-lg text-gray-600 space-y-2 sm:space-y-3">
              {errorDetails.orderId && (
                <div className="flex justify-between items-center p-2 sm:p-3 bg-white/70 rounded-lg sm:rounded-xl border border-red-100">
                  <span className="font-medium text-xs sm:text-sm lg:text-base xl:text-lg">Mã đơn hàng:</span>
                  <span className="font-bold text-red-700 text-sm sm:text-base lg:text-lg xl:text-xl font-mono">#{errorDetails.orderId}</span>
                </div>
              )}
              {errorDetails.responseCode && (
                <div className="flex justify-between items-center p-2 sm:p-3 bg-white/70 rounded-lg sm:rounded-xl border border-red-100">
                  <span className="font-medium text-xs sm:text-sm lg:text-base xl:text-lg">Mã lỗi:</span>
                  <span className="font-bold text-red-600 text-sm sm:text-base lg:text-lg xl:text-xl">{errorDetails.responseCode}</span>
                </div>
              )}
              <div className="flex justify-between items-center p-2 sm:p-3 bg-white/70 rounded-lg sm:rounded-xl border border-red-100">
                <span className="font-medium text-xs sm:text-sm lg:text-base xl:text-lg">Phương thức thanh toán:</span>
                <span className="font-semibold text-red-600 text-xs sm:text-sm lg:text-base xl:text-lg">💳 Thanh toán online</span>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons - optimized for 1920x1080 */}
        <div className="space-y-3 sm:space-y-4 relative z-10">
          <button
            onClick={handleRetryPayment}
            className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 sm:py-4 lg:py-5 xl:py-6 px-6 sm:px-8 lg:px-10 xl:px-12 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg lg:text-xl xl:text-2xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl flex items-center justify-center gap-2 sm:gap-3"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            🔄 Thử lại thanh toán
          </button>

          <button
            onClick={handleBackToCart}
            className="w-full bg-gradient-to-r from-gray-100 via-gray-200 to-gray-300 text-gray-700 py-3 sm:py-4 lg:py-5 xl:py-6 px-6 sm:px-8 lg:px-10 xl:px-12 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg lg:text-xl xl:text-2xl hover:from-gray-200 hover:via-gray-300 hover:to-gray-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl border border-gray-300/50 flex items-center justify-center gap-2 sm:gap-3"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.1 5H19M7 13v8a2 2 0 002 2h10a2 2 0 002-2v-3"></path>
            </svg>
            🛒 Quay lại giỏ hàng
          </button>

          <button
            onClick={handleContactSupport}
            className="w-full bg-gradient-to-r from-blue-100 via-blue-200 to-blue-300 text-blue-700 py-3 sm:py-4 lg:py-5 xl:py-6 px-6 sm:px-8 lg:px-10 xl:px-12 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg lg:text-xl xl:text-2xl hover:from-blue-200 hover:via-blue-300 hover:to-blue-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl border border-blue-300/50 flex items-center justify-center gap-2 sm:gap-3"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            📞 Liên hệ hỗ trợ
          </button>
        </div>

        {/* Auto redirect notice - optimized for 1920x1080 */}
        <p className="text-xs sm:text-sm lg:text-base xl:text-lg text-gray-500 mt-4 sm:mt-6 lg:mt-8 xl:mt-10 relative z-10">
          ⏰ Tự động quay lại giỏ hàng sau 10 giây...
        </p>
      </div>
    </div>
  )
}

export default PaymentFailed