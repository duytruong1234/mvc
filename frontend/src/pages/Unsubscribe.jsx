import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

const Unsubscribe = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('loading') // loading, success, error, not_found
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [reason, setReason] = useState('')
  const [feedback, setFeedback] = useState('')
  const [showFeedback, setShowFeedback] = useState(false)

  const backendUrl = 'http://localhost:4000'
  const token = searchParams.get('token')

  const handleUnsubscribe = useCallback(async () => {
    try {
      const response = await axios.post(`${backendUrl}/api/newsletter/unsubscribe`, {
        token,
        reason: reason || 'user_request'
      })

      if (response.data.success) {
        setStatus('success')
        setMessage(response.data.message)
        setEmail(response.data.email)
        setShowFeedback(true)
      } else {
        setStatus('error')
        setMessage(response.data.message)
      }
    } catch (error) {
      console.error('Unsubscribe error:', error)
      setStatus('error')
      if (error.response?.status === 404) {
        setMessage('Email không tồn tại hoặc đã được hủy đăng ký trước đó')
      } else if (error.response?.status === 400) {
        setMessage('Link hủy đăng ký không hợp lệ hoặc đã hết hạn')
      } else {
        setMessage('Có lỗi xảy ra. Vui lòng thử lại sau.')
      }
    }
  }, [token, reason])

  useEffect(() => {
    if (token) {
      handleUnsubscribe()
    } else {
      setStatus('error')
      setMessage('Link hủy đăng ký không hợp lệ')
    }
  }, [token, handleUnsubscribe])

  const handleReasonSubmit = async () => {
    if (!reason && !feedback) {
      return
    }

    try {
      await axios.post(`${backendUrl}/api/newsletter/feedback`, {
        email,
        reason,
        feedback,
        type: 'unsubscribe'
      })
      setShowFeedback(false)
    } catch (error) {
      console.error('Feedback error:', error)
    }
  }

  const handleResubscribe = async () => {
    try {
      const response = await axios.post(`${backendUrl}/api/newsletter/subscribe`, {
        email,
        source: 'resubscribe'
      })

      if (response.data.success) {
        setMessage('Đã đăng ký lại thành công! Cảm ơn bạn đã quay trở lại.')
        setShowFeedback(false)
      }
    } catch (error) {
      console.error('Resubscribe error:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Hủy đăng ký Newsletter
          </h2>
        </div>

        <div className="bg-white p-8 rounded-lg shadow-lg">
          {status === 'loading' && (
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Đang xử lý...</p>
            </div>
          )}

          {status === 'success' && !showFeedback && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900">Hủy đăng ký thành công</h3>
              <p className="text-gray-600">{message}</p>
              <p className="text-sm text-gray-500">Email: {email}</p>
              
              <div className="space-y-3 pt-4">
                <button
                  onClick={() => setShowFeedback(true)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-lg transition duration-200"
                >
                  Góp ý lý do hủy đăng ký
                </button>
                <button
                  onClick={handleResubscribe}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
                >
                  Đăng ký lại
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="w-full text-blue-600 hover:text-blue-800 font-medium py-2 px-4 transition duration-200"
                >
                  Về trang chủ
                </button>
              </div>
            </div>
          )}

          {status === 'success' && showFeedback && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 text-center">
                Vì sao bạn hủy đăng ký?
              </h3>
              <p className="text-sm text-gray-600 text-center">
                Góp ý của bạn giúp chúng tôi cải thiện dịch vụ tốt hơn
              </p>

              <div className="space-y-3">
                {[
                  { value: 'too_many_emails', label: 'Nhận quá nhiều email' },
                  { value: 'not_relevant', label: 'Nội dung không phù hợp' },
                  { value: 'found_elsewhere', label: 'Tìm thấy nguồn thông tin khác' },
                  { value: 'privacy_concerns', label: 'Lo ngại về quyền riêng tư' },
                  { value: 'other', label: 'Lý do khác' }
                ].map((option) => (
                  <label key={option.value} className="flex items-center">
                    <input
                      type="radio"
                      name="reason"
                      value={option.value}
                      checked={reason === option.value}
                      onChange={(e) => setReason(e.target.value)}
                      className="mr-3 text-blue-600"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>

              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Góp ý thêm (tùy chọn)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={3}
              />

              <div className="flex space-x-3">
                <button
                  onClick={handleReasonSubmit}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
                >
                  Gửi góp ý
                </button>
                <button
                  onClick={() => setShowFeedback(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium py-2 px-4 rounded-lg transition duration-200"
                >
                  Bỏ qua
                </button>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900">Có lỗi xảy ra</h3>
              <p className="text-gray-600">{message}</p>
              
              <div className="space-y-3 pt-4">
                <button
                  onClick={() => navigate('/')}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
                >
                  Về trang chủ
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="w-full text-blue-600 hover:text-blue-800 font-medium py-2 px-4 transition duration-200"
                >
                  Thử lại
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="text-center text-sm text-gray-500">
          <p>
            Nếu bạn cần hỗ trợ, vui lòng liên hệ{' '}
            <a href="mailto:support@yourdomain.com" className="text-blue-600 hover:text-blue-800">
              support@yourdomain.com
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Unsubscribe
