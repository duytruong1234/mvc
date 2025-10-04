import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const PaymentResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [paymentResult, setPaymentResult] = useState(null);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const resultCode = searchParams.get('resultCode');
    const orderId = searchParams.get('orderId');
    const message = searchParams.get('message');
    const amount = searchParams.get('amount');

    console.log('Payment result params:', {
      resultCode,
      orderId,
      message,
      amount
    });

    if (resultCode === '0') {
      // Payment successful - redirect to success page
      const orderDetails = {
        orderId,
        amount,
        paymentMethod: 'Stripe',
        status: 'success'
      };
      
      toast.success('Thanh toán thành công!');
      
      // Redirect to payment success page with order details
      navigate('/payment-success', {
        replace: true,
        state: { orderDetails }
      });
      
    } else {
      // Payment failed
      setPaymentResult({
        success: false,
        message: message || 'Thanh toán thất bại!',
        orderId,
        amount
      });
      toast.error(message || 'Thanh toán thất bại!');
      setLoading(false);
    }
  }, [location, navigate]);

  const handleContinueShopping = () => {
    navigate('/');
  };

  const handleViewOrders = () => {
    navigate('/orders');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang xử lý kết quả thanh toán...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        {paymentResult?.success ? (
          <>
            {/* Success Icon */}
            <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            
            <h2 className="text-2xl font-bold text-green-600 mb-2">
              Thanh toán thành công!
            </h2>
            
            <p className="text-gray-600 mb-6">
              Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đang được xử lý.
            </p>
            
            {paymentResult.orderId && (
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <p className="text-sm text-gray-600">Mã đơn hàng:</p>
                <p className="font-mono text-sm font-medium">{paymentResult.orderId}</p>
                {paymentResult.amount && (
                  <>
                    <p className="text-sm text-gray-600 mt-2">Số tiền:</p>
                    <p className="font-medium">{Number(paymentResult.amount).toLocaleString('vi-VN')} VNĐ</p>
                  </>
                )}
              </div>
            )}
            
            <div className="space-y-3">
              <button
                onClick={handleViewOrders}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Xem đơn hàng
              </button>
              
              <button
                onClick={handleContinueShopping}
                className="w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Error Icon */}
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </div>
            
            <h2 className="text-2xl font-bold text-red-600 mb-2">
              Thanh toán thất bại
            </h2>
            
            <p className="text-gray-600 mb-6">
              {paymentResult?.message || 'Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại.'}
            </p>
            
            {paymentResult?.orderId && (
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <p className="text-sm text-gray-600">Mã đơn hàng:</p>
                <p className="font-mono text-sm font-medium">{paymentResult.orderId}</p>
              </div>
            )}
            
            <div className="space-y-3">
              <button
                onClick={handleViewOrders}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Xem đơn hàng
              </button>
              
              <button
                onClick={handleContinueShopping}
                className="w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Quay lại trang chủ
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentResult;
