import React, { useState, useContext, useEffect } from 'react';
import { ShopContext } from '../context/ShopContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';

const ResetPassword = () => {
  const { backendUrl, navigate } = useContext(ShopContext);
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({
    code: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [token, setToken] = useState('');

  useEffect(() => {
    // Get token from URL parameters
    const urlToken = searchParams.get('token');
    if (urlToken) {
      setToken(urlToken);
    } else {
      toast.error('Invalid reset link');
      navigate('/auth/login');
    }
  }, [searchParams, navigate]);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (!formData.code || !formData.newPassword || !formData.confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(backendUrl + '/api/user/reset-password', {
        token: token,
        code: formData.code,
        newPassword: formData.newPassword
      });

      if (response.data.success) {
        toast.success('Đặt lại mật khẩu thành công! Bây giờ bạn có thể đăng nhập với mật khẩu mới.');
        navigate('/auth/login');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Không thể đặt lại mật khẩu');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="space-y-6">
        <div className='text-center'>
          <h2 className='text-2xl font-semibold text-gray-900 mb-2'>Invalid Reset Link</h2>
          <p className='text-gray-600'>
            The password reset link is invalid or has expired.
          </p>
        </div>
        <div className='text-center'>
          <Link
            to="/auth/forgot-password"
            className='text-blue-600 hover:text-blue-800 font-medium'
          >
            Request New Reset Link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className='text-center'>
        <h2 className='text-2xl font-semibold text-gray-900 mb-2'>Reset Password</h2>
        <p className='text-gray-600'>
          Enter the verification code from your email and create a new password.
        </p>
      </div>

      <form onSubmit={handleResetPassword} className='space-y-4'>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <p className="text-blue-800 text-sm">
            📧 Check your email for the 6-digit verification code
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Verification Code
          </label>
          <input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({...formData, code: e.target.value})}
            className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-center text-2xl font-mono tracking-widest'
            placeholder='000000'
            maxLength="6"
            required
            disabled={isLoading}
          />
          <p className="text-xs text-gray-500 mt-1">Enter the 6-digit code from your email</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            New Password
          </label>
          <input
            type="password"
            value={formData.newPassword}
            onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
            className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
            placeholder='Enter new password'
            required
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirm New Password
          </label>
          <input
            type="password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
            className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
            placeholder='Confirm new password'
            required
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className='w-full bg-black hover:bg-gray-800 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200'
        >
          {isLoading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>

      <div className='text-center'>
        <p className='text-sm text-gray-600'>
          Remember your password? {' '}
          <Link
            to="/auth/login"
            className='text-blue-600 hover:text-blue-800 font-medium'
          >
            Quay lại đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
