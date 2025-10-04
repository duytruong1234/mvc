import React, { useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const Login = ({ setToken, setShipperData }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const backendUrl = 'http://localhost:4000'

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    console.log('Login attempt:', { email, password: '***' })
    console.log('Backend URL:', backendUrl)
    
    try {
      const response = await axios.post(`${backendUrl}/api/shipper/login`, { 
        email, 
        password 
      })
      
      console.log('Login response:', response.data)
      
      if (response.data.success) {
        setToken(response.data.token)
        setShipperData(response.data.shipper)
        toast.success(response.data.message || 'Đăng nhập thành công')
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error('Login error:', error)
      console.error('Error response:', error.response?.data)
      toast.error(error.response?.data?.message || 'Lỗi đăng nhập')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center w-full bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'>
      <div className='bg-white shadow-2xl rounded-2xl px-10 py-8 max-w-md w-full mx-4 border border-gray-100'>
        {/* Header */}
        <div className='text-center mb-8'>
          <div className='w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg'>
            <svg className='w-8 h-8 text-white' fill='currentColor' viewBox='0 0 20 20'>
              <path d='M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z'/>
              <path d='M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1V8a1 1 0 00-1-1h-3z'/>
            </svg>
          </div>
          <h1 className='text-3xl font-bold text-gray-800 mb-2'>Shipper Dashboard</h1>
          <p className='text-gray-600 text-sm'>Đăng nhập để quản lý đơn hàng giao hàng</p>
        </div>

        <form onSubmit={onSubmitHandler} className='space-y-6'>
          {/* Email Field */}
          <div className='relative'>
            <label className='block text-sm font-semibold text-gray-700 mb-2'>
              Email
            </label>
            <div className='relative'>
              <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                <svg className='h-5 w-5 text-gray-400' fill='currentColor' viewBox='0 0 20 20'>
                  <path d='M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z' />
                  <path d='M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z' />
                </svg>
              </div>
              <input 
                onChange={(e) => setEmail(e.target.value)} 
                value={email} 
                className='w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 bg-gray-50 focus:bg-white' 
                type="email" 
                placeholder='shipper@example.com' 
                required 
                disabled={loading}
              />
            </div>
          </div>

          {/* Password Field */}
          <div className='relative'>
            <label className='block text-sm font-semibold text-gray-700 mb-2'>
              Mật khẩu
            </label>
            <div className='relative'>
              <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                <svg className='h-5 w-5 text-gray-400' fill='currentColor' viewBox='0 0 20 20'>
                  <path fillRule='evenodd' d='M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z' clipRule='evenodd' />
                </svg>
              </div>
              <input 
                onChange={(e) => setPassword(e.target.value)} 
                value={password} 
                className='w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 bg-gray-50 focus:bg-white' 
                type="password" 
                placeholder="Nhập mật khẩu của bạn" 
                required 
                disabled={loading}
              />
            </div>
          </div>

          {/* Login Button */}
          <button 
            className='w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none' 
            type="submit"
            disabled={loading}
          >
            <span className='flex items-center justify-center'>
              {loading ? (
                <>
                  <svg className='animate-spin -ml-1 mr-3 h-5 w-5 text-white' fill='none' viewBox='0 0 24 24'>
                    <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4'></circle>
                    <path className='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'></path>
                  </svg>
                  Đang đăng nhập...
                </>
              ) : (
                <>
                  <svg className='w-5 h-5 mr-2' fill='currentColor' viewBox='0 0 20 20'>
                    <path fillRule='evenodd' d='M3 3a1 1 0 011 1v12a1 1 0 11-2 0V4a1 1 0 011-1zm7.707 3.293a1 1 0 010 1.414L9.414 9H17a1 1 0 110 2H9.414l1.293 1.293a1 1 0 01-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0z' clipRule='evenodd' />
                  </svg>
                  Đăng nhập
                </>
              )}
            </span>
          </button>
        </form>

        {/* Footer */}
        <div className='mt-8 text-center'>
          <p className='text-xs text-gray-500'>
            © 2024 E-commerce Shipper Dashboard. Tất cả quyền được bảo lưu.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login