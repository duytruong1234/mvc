import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { Link } from 'react-router-dom';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const Login = () => {
  console.log('Google Client ID:', GOOGLE_CLIENT_ID); // Debug log
  const { token, loginAndFetchCart, navigate, backendUrl } = useContext(ShopContext)
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    try {
      const response = await axios.post(backendUrl + '/api/user/login', {
        email: formData.email,
        password: formData.password
      });
      if (response.data.success) {
        await loginAndFetchCart(response.data.token);
        toast.success('Đăng nhập thành công');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || error.message);
    }
  }
  const handleGoogleLogin = async (credentialResponse) => {
    try {
      const res = await axios.post(backendUrl + '/api/user/auth/google', {
        token: credentialResponse.credential
      });
      await loginAndFetchCart(res.data.token);
      toast.success('Đăng nhập Google thành công!');
      navigate('/');
    } catch (err) {
      toast.error('Đăng nhập Google thất bại! ' + (err?.response?.data?.message || err.message));
    }
  };
  useEffect(() => {
    if(token) {
      navigate('/');
    }
  }, [token, navigate]);

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 space-y-6">
          <div className='text-center'>
            <h2 className='text-3xl font-bold text-gray-900 mb-2'>Chào mừng trở lại</h2>
            <p className='text-gray-600'>
              Đăng nhập vào tài khoản của bạn để tiếp tục
            </p>
          </div>
          
          <form onSubmit={onSubmitHandler} className='space-y-5'>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Địa chỉ email
              </label>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 shadow-sm hover:shadow-md' 
                placeholder='Nhập email của bạn' 
                required 
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mật khẩu
              </label>
              <input 
                type="password" 
                name="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 shadow-sm hover:shadow-md' 
                placeholder='Nhập mật khẩu của bạn' 
                required 
              />
            </div>
            
            <div className='text-right'>
              <Link to="/auth/forgot-password">
                <p className='text-sm text-indigo-600 hover:text-indigo-800 cursor-pointer font-medium'>
                  Quên mật khẩu?
                </p>
              </Link>
            </div>
            
            <button 
              type="submit" 
              className='w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg'
            >
              Đăng nhập
            </button>
          </form>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white text-gray-500 font-medium">Hoặc tiếp tục với</span>
            </div>
          </div>
          
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleLogin}
              onError={() => toast.error('Đăng nhập Google thất bại')}
              theme="outline"
              size="large"
              shape="rectangular"
              text="continue_with"
              width="100%"
            />
          </div>
          
          <div className='text-center'>
            <p className='text-sm text-gray-600'>
              Chưa có tài khoản? {' '}
              <Link 
                to="/auth/register"
                className='text-indigo-600 hover:text-indigo-800 font-semibold'
              >
                Tạo tài khoản
              </Link>
            </p>
          </div>
        </div>
      </div>
    </GoogleOAuthProvider>
  )
}

export default Login
