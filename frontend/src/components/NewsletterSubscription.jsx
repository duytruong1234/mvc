import React, { useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const NewsletterSubscription = ({ variant = 'default' }) => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [subscribed, setSubscribed] = useState(false)

  const backendUrl = 'http://localhost:4000'

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!email.trim()) {
      toast.error('Vui lòng nhập địa chỉ email')
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      toast.error('Định dạng email không hợp lệ')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post(`${backendUrl}/api/newsletter/subscribe`, {
        email: email.trim().toLowerCase(),
        source: 'website',
        preferences: {
          promotions: true,
          newProducts: true,
          orderUpdates: false,
          weeklyNews: true
        }
      })

      if (response.data.success) {
        setSubscribed(true)
        setEmail('')
        toast.success(response.data.message)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error('Newsletter subscription error:', error)
      toast.error('Có lỗi xảy ra. Vui lòng thử lại sau.')
    } finally {
      setLoading(false)
    }
  }

  // Render variants
  if (variant === 'footer') {
    return (
      <div className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Đăng ký nhận tin
            </h3>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              Nhận thông tin về sản phẩm mới, khuyến mãi đặc biệt và các tin tức thú vị từ chúng tôi.
            </p>
            
            {!subscribed ? (
              <form onSubmit={handleSubmit} className="max-w-md mx-auto flex gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập địa chỉ email của bạn"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !email.trim()}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  {loading ? 'Đang xử lý...' : 'Đăng ký'}
                </button>
              </form>
            ) : (
              <div className="max-w-md mx-auto p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-green-800 font-medium">Cảm ơn bạn đã đăng ký!</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'popup') {
    return (
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md mx-auto">
        <div className="text-center">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Nhận ưu đãi 20% cho đơn hàng đầu tiên
          </h3>
          <p className="text-gray-600 mb-6">
            Đăng ký nhận tin để không bỏ lỡ các khuyến mãi đặc biệt
          </p>
          
          {!subscribed ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Nhập email của bạn"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full bg-black hover:bg-gray-800 disabled:bg-gray-400 text-white py-3 rounded-lg font-medium transition-colors"
              >
                {loading ? 'Đang xử lý...' : 'ĐĂNG KÝ NGAY'}
              </button>
            </form>
          ) : (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-green-800 font-medium">Đăng ký thành công!</span>
              </div>
            </div>
          )}
          
          <p className="text-xs text-gray-500 mt-4">
            Bằng việc đăng ký, bạn đồng ý với điều khoản sử dụng của chúng tôi.
          </p>
        </div>
      </div>
    )
  }

  // Modern glassmorphism variant
  if (variant === 'modern') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] py-16">
        <h2 className="text-gray-900 text-2xl md:text-3xl font-bold mb-2 text-center">
          Đăng ký nhận tin mới nhất
        </h2>
        <p className="text-gray-600 max-w-xl text-center mb-8">
          Hãy là người đầu tiên biết về các sản phẩm mới, ưu đãi đặc biệt và xu hướng thời trang mới nhất từ chúng tôi.
        </p>

        <div className="backdrop-blur-sm bg-white/80 border border-gray-200/50 rounded-2xl shadow-xl px-6 py-8 w-full max-w-md mx-auto flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 8V6a2 2 0 00-2-2H5a2 2 0 00-2 2v2m18 0a2 2 0 01-2 2H5a2 2 0 01-2-2m18 0v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8m0 0V6a2 2 0 012-2h14a2 2 0 012 2v2z" />
            </svg>
            <span className="font-semibold text-lg text-gray-800">Nhận ưu đãi 20% ngay!</span>
          </div>

          {!subscribed ? (
            <form onSubmit={handleSubmit} className="w-full flex flex-col md:flex-row items-center gap-3 mt-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full md:flex-1 px-4 py-3 rounded-xl outline-none bg-white border border-gray-200 shadow-sm text-gray-700 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all duration-300"
                placeholder="Nhập email của bạn..."
                disabled={loading}
                required
              />
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 hover:from-blue-600 hover:to-blue-700 hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Đang xử lý...' : 'Đăng ký'}
              </button>
            </form>
          ) : (
            <div className="w-full p-4 bg-green-50 border border-green-200 rounded-xl">
              <div className="flex items-center justify-center gap-2">
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-green-600 font-semibold">Cảm ơn bạn đã đăng ký!</span>
              </div>
            </div>
          )}

          <div className="text-xs text-gray-500 mt-1 text-center">
            Bạn có thể hủy đăng ký bất cứ lúc nào.
          </div>
        </div>
      </div>
    )
  }
}

export default NewsletterSubscription
