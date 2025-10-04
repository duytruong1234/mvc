import React, { useState, useContext } from 'react';
import { ShopContext } from '../context/ShopContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const { backendUrl } = useContext(ShopContext);
  const [step, setStep] = useState(1); // 1: Enter email, 2: Enter code & new password
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [formData, setFormData] = useState({
    code: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSendCode = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(backendUrl + '/api/user/forgot-password', {
        email: email
      });

      if (response.data.success) {
        setResetToken(response.data.resetToken);
        setStep(2);
        toast.success('Verification code sent to your email!');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to send verification code');
    } finally {
      setIsLoading(false);
    }
  };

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
        token: resetToken,
        code: formData.code,
        newPassword: formData.newPassword
      });

      if (response.data.success) {
        toast.success('Password reset successfully! You can now login with your new password.');
        // Reset form and go back to step 1
        setStep(1);
        setEmail('');
        setResetToken('');
        setFormData({ code: '', newPassword: '', confirmPassword: '' });
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToEmail = () => {
    setStep(1);
    setFormData({ code: '', newPassword: '', confirmPassword: '' });
  };

  return (
    <div className="space-y-6">
      <div className='text-center'>
        <h2 className='text-2xl font-semibold text-gray-900 mb-2'>
          {step === 1 ? 'Forgot Password' : 'Reset Password'}
        </h2>
        <p className='text-gray-600'>
          {step === 1 
            ? 'Enter your email address and we\'ll send you a verification code.' 
            : 'Enter the verification code sent to your email and create a new password.'
          }
        </p>
      </div>

      {step === 1 ? (
        // Step 1: Enter Email
        <form onSubmit={handleSendCode} className='space-y-4'>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all'
              placeholder='Enter your email address'
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className='w-full bg-black hover:bg-gray-800 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200'
          >
            {isLoading ? 'Sending...' : 'Send Verification Code'}
          </button>
        </form>
      ) : (
        // Step 2: Enter Code & New Password
        <form onSubmit={handleResetPassword} className='space-y-4'>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-blue-800 text-sm">
              📧 Verification code sent to: <strong>{email}</strong>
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

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={handleBackToEmail}
              disabled={isLoading}
              className='flex-1 bg-gray-500 hover:bg-gray-600 disabled:bg-gray-300 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200'
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className='flex-1 bg-black hover:bg-gray-800 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200'
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </button>
          </div>
        </form>
      )}

      <div className='text-center'>
        <p className='text-sm text-gray-600'>
          Remember your password? {' '}
          <Link
            to="/auth/login"
            className='text-blue-600 hover:text-blue-800 font-medium'
          >
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
