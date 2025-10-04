import React, { useState, useEffect, useContext } from 'react'
import Title from '../components/Title'
import CartTotal from '../components/CartTotal'
import CouponInput from '../components/CouponInput'
import ErrorBoundary from '../components/ErrorBoundary'
import { ShopContext } from '../context/ShopContext'
import { toast } from 'react-toastify'
import axios from 'axios'

const PlaceOrder = () => {
  const [method, setMethod] = useState('cod')
  const { navigate, backendUrl, token, cartItems, setCartItems, getCartAmount, delivery_fee, products, clearCart, userData } = useContext(ShopContext);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});
  
  // New states for coupon
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [cartAmount, setCartAmount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false); // Add loading state

  // Update cart amount when cart changes
  useEffect(() => {
    const updateCartAmount = async () => {
      const amount = await getCartAmount();
      setCartAmount(amount);
    };
    updateCartAmount();
  }, [cartItems, getCartAmount]);

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  }

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Please fill out this field';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Please fill out this field';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Please fill out this field';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.street.trim()) {
      newErrors.street = 'Please fill out this field';
    }
    if (!formData.city.trim()) {
      newErrors.city = 'Please fill out this field';
    }
    if (!formData.state.trim()) {
      newErrors.state = 'Please fill out this field';
    }
    if (!formData.zipcode.trim()) {
      newErrors.zipcode = 'Please fill out this field';
    }
    if (!formData.country.trim()) {
      newErrors.country = 'Please fill out this field';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Please fill out this field';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // Handler for coupon application
  const handleCouponApplied = (couponData) => {
    setAppliedCoupon(couponData);
  };

  // Calculate final order amount with discounts
  const calculateFinalAmount = () => {
    let finalAmount = cartAmount;
    
    // Apply coupon discount
    if (appliedCoupon) {
      finalAmount -= appliedCoupon.discountAmount;
    }
    
    // Add shipping fee (unless free shipping from coupon)
    const hasFreeShipping = appliedCoupon && appliedCoupon.discountType === 'FreeShipping';
    if (!hasFreeShipping) {
      finalAmount += delivery_fee;
    }
    
    return Math.max(0, finalAmount);
  };

  // Calculate original amount with shipping
  const calculateOriginalAmount = () => {
    return cartAmount + delivery_fee;
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    
    console.log('=== PLACE ORDER DEBUG ===');
    console.log('token:', token);
    console.log('cartItems:', cartItems);
    console.log('formData:', formData);
    console.log('method:', method);
    console.log('backendUrl:', backendUrl);
    console.log('appliedCoupon:', appliedCoupon);
    console.log('cartAmount:', cartAmount);
    
    if (!token) {
      toast.error('Vui lòng đăng nhập trước');
      navigate('/auth/login');
      return;
    }

    // Check if cart is empty BEFORE any other validation
    if (cartAmount === 0) {
      toast.error('Giỏ hàng trống! Vui lòng thêm sản phẩm trước khi đặt hàng.');
      navigate('/');
      return;
    }
    
    if (!validateForm()) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (isProcessing) {
      console.log('Already processing, ignoring duplicate submission');
      return;
    }

    console.log('🚀 PLACE ORDER DEBUG START');
    console.log('Current URL:', window.location.href);
    console.log('isProcessing:', isProcessing);
    console.log('cartAmount:', cartAmount);
    console.log('method:', method);
    console.log('navigate function:', typeof navigate);

    // Safety timeout to prevent indefinite processing state
    const safetyTimeout = setTimeout(() => {
      console.warn('⚠️ Safety timeout triggered, resetting processing state');
      setIsProcessing(false);
      toast.error('Xử lý đơn hàng quá lâu. Vui lòng thử lại.', {
        position: "top-center"
      });
    }, 45000); // 45 seconds safety timeout

    try {
      setIsProcessing(true); // Set loading state
      console.log('🔄 Order placement started');
      
      let orderItems = [];

      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            const itemInfo = structuredClone(products.find(product => product._id === items));
            if (itemInfo) {
              itemInfo.size = item;
              itemInfo.quantity = cartItems[items][item];
              
              // Use sale price if product is on sale
              if (itemInfo.onSale && itemInfo.salePrice && itemInfo.salePrice < itemInfo.price) {
                itemInfo.currentPrice = itemInfo.salePrice;
                itemInfo.originalPrice = itemInfo.price;
                itemInfo.isOnSale = true;
              } else {
                itemInfo.currentPrice = itemInfo.price;
                itemInfo.isOnSale = false;
              }
              
              orderItems.push(itemInfo);
            }
          }
        }
      }
 
      console.log('orderItems:', orderItems);

      if (orderItems.length === 0) {
        toast.error('Your cart is empty');
        setIsProcessing(false);
        navigate('/');
        return;
      }

      // Lấy userId từ userData context
      const userId = userData?._id;
      
      if (!userId) {
        toast.error('Không thể xác định thông tin người dùng. Vui lòng đăng nhập lại.');
        setIsProcessing(false);
        navigate('/auth/login');
        return;
      }

      let orderData = {
        userId,
        address: formData,
        items: orderItems,
        amount: calculateFinalAmount(),
        originalAmount: calculateOriginalAmount(),
        appliedCoupon: appliedCoupon
      };

      console.log('orderData:', orderData);

      switch (method) {
        case 'cod': {
          console.log('🔄 Placing COD order...');
          
          // Use timeout to prevent hanging
          const orderPromise = axios.post(backendUrl + '/api/order/place', orderData, { 
            headers: { token },
            timeout: 30000 // 30 second timeout
          });
          
          const response = await Promise.race([
            orderPromise,
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Request timeout')), 30000)
            )
          ]);
          
          console.log('📦 Order response:', response.data);
          
          if (response.data.success) {
            console.log('✅ COD Order successful, clearing cart and navigating...');
            
            // 1. Clear cart immediately for UI responsiveness
            setCartItems({});
            
            // 2. Clear backend cart in background (non-blocking)
            clearCart().catch(cartError => {
              console.warn('⚠️ Failed to clear backend cart:', cartError);
            });
            
            // 3. Reset processing state before navigation
            setIsProcessing(false);
            
            // 4. Navigate directly to payment success page
            console.log('🔄 Navigating to payment success...');
            navigate('/payment-success', {
              state: { orderDetails: response.data.order },
              replace: true
            });
            
          } else {
            console.error('❌ Order failed:', response.data);
            // Hiển thị lỗi cụ thể từ backend
            if (response.data.insufficientItems && response.data.insufficientItems.length > 0) {
              const errorMessages = response.data.insufficientItems.map(item => 
                `${item.name} (${item.size}): ${item.message}`
              );
              console.log('🚫 Insufficient stock items:', response.data.insufficientItems);
              toast.error(`Lỗi kho hàng:\n${errorMessages.join('\n')}`, {
                autoClose: 8000,
                position: "top-center"
              });
            } else {
              toast.error(response.data.message || 'Đặt hàng thất bại');
            }
          }
          break;
        }

        case 'stripe': {
          console.log('🔄 Placing Stripe order...');
          
          try {
            const stripePromise = axios.post(backendUrl + '/api/order/stripe', orderData, { 
              headers: { token },
              timeout: 30000
            });
            
            const stripeResponse = await Promise.race([
              stripePromise,
              new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Stripe request timeout')), 30000)
              )
            ]);
            
            if (stripeResponse.data.success) {
              console.log('✅ Stripe order created, redirecting...');
              
              // 1. Clear cart immediately 
              setCartItems({});
              
              // 2. Reset processing state
              setIsProcessing(false);
              
              // 3. Clear backend cart
              clearCart().catch(cartError => {
                console.warn('⚠️ Failed to clear backend cart:', cartError);
              });
              
              // 4. Force redirect to Stripe immediately
              console.log('🔄 Redirecting to Stripe:', stripeResponse.data.url);
              window.location.replace(stripeResponse.data.url);
              
            } else {
              toast.error(stripeResponse.data.message);
            }
          } catch (stripeError) {
            console.error('❌ Stripe order error:', stripeError);
            if (stripeError.message === 'Stripe request timeout') {
              toast.error('Stripe payment timeout. Please try again.', {
                position: "top-center"
              });
            } else {
              toast.error(stripeError.response?.data?.message || 'Stripe payment failed');
            }
            throw stripeError; // Re-throw to be caught by main catch block
          }
          break;
        }

        default:
          toast.error('Please select a payment method');
          break;
      }

    } catch (error) {
      console.error('❌ Order placement error:', error);
      console.error('Error details:', error.response?.data);
      
      // Enhanced error handling
      if (error.message === 'Request timeout' || error.message === 'Stripe request timeout') {
        toast.error('Request timed out. Please check your connection and try again.', {
          autoClose: 5000,
          position: "top-center"
        });
      } else if (error.response?.data?.message === 'Lỗi hệ thống khi kiểm tra kho') {
        toast.error('Lỗi hệ thống khi kiểm tra kho hàng. Vui lòng thử lại sau vài phút hoặc liên hệ hỗ trợ.', {
          autoClose: 8000,
          position: "top-center"
        });
      } else if (error.response?.data?.insufficientItems) {
        const errorMessages = error.response.data.insufficientItems.map(item => 
          `${item.name} (${item.size}): ${item.message}`
        );
        toast.error(`Lỗi kho hàng:\n${errorMessages.join('\n')}`, {
          autoClose: 8000,
          position: "top-center"
        });
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
        toast.error('Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.');
      } else {
        toast.error('Đã xảy ra lỗi khi đặt hàng. Vui lòng thử lại.');
      }
    } finally {
      console.log('🔄 Resetting processing state in finally block');
      
      // Clear safety timeout if exists
      if (typeof safetyTimeout !== 'undefined') {
        clearTimeout(safetyTimeout);
      }
      
      setIsProcessing(false); // Đảm bảo luôn reset loading state
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    console.log('🏗️ PlaceOrder component mounted');
    console.log('Available navigation function:', typeof navigate);
    
    return () => {
      console.log('🗑️ PlaceOrder component unmounting');
    };
  }, [navigate])
  
  useEffect(() => {
    console.log('🔄 PlaceOrder navigation dependency changed:', typeof navigate);
  }, [navigate])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header Section */}
        <div className='mb-6'>
          <div className='flex items-center justify-between mb-4'>
            <div>
              <h1 className='text-2xl font-bold text-gray-900 mb-1'>Thanh toán</h1>
              <p className='text-gray-600 text-sm'>Hoàn tất đơn hàng của bạn</p>
            </div>
            <div className='hidden sm:flex items-center space-x-3'>
              <div className='flex items-center space-x-2 text-sm text-gray-600'>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Giao hàng miễn phí từ 500k</span>
              </div>
            </div>
          </div>

          {/* Progress Steps */}
          <div className='flex items-center space-x-3 mb-4'>
            <div className='flex items-center'>
              <div className='w-7 h-7 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-semibold'>✓</div>
              <span className='ml-2 text-sm font-medium text-green-600'>Giỏ hàng</span>
            </div>
            <div className='w-6 h-px bg-green-600'></div>
            <div className='flex items-center'>
              <div className='w-7 h-7 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-semibold'>2</div>
              <span className='ml-2 text-sm font-medium text-blue-600'>Thanh toán</span>
            </div>
            <div className='w-6 h-px bg-gray-300'></div>
            <div className='flex items-center'>
              <div className='w-7 h-7 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-xs font-semibold'>3</div>
              <span className='ml-2 text-sm font-medium text-gray-600'>Thanh toán thành công</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Loading Overlay */}
          {isProcessing && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-8 flex flex-col items-center shadow-lg">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
                <p className="text-lg font-semibold text-gray-700">Đang xử lý đơn hàng...</p>
                <p className="text-sm text-gray-500 mt-2">Vui lòng không tắt trang</p>
              </div>
            </div>
          )}

          {/* Left Side: Delivery Info */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className='px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white'>
              <h2 className="text-xl font-bold mb-1">Thông tin giao hàng</h2>
              <p className="text-gray-100 text-sm">Vui lòng điền đầy đủ thông tin để nhận hàng</p>
            </div>

            {/* Form Content */}
            <div className="p-6">
              <div className="space-y-4">
                {/* Name Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Họ <span className="text-red-500">*</span>
                    </label>
                    <input
                      onChange={onChangeHandler}
                      name="firstName"
                      value={formData.firstName}
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-300 ${errors.firstName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                      type="text"
                      placeholder="Nhập họ của bạn"
                    />
                    {errors.firstName && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        {errors.firstName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tên <span className="text-red-500">*</span>
                    </label>
                    <input
                      onChange={onChangeHandler}
                      name="lastName"
                      value={formData.lastName}
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-300 ${errors.lastName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                      type="text"
                      placeholder="Nhập tên của bạn"
                    />
                    {errors.lastName && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        {errors.lastName}
                      </p>
                    )}
                  </div>
                </div>
              
                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    onChange={onChangeHandler}
                    name="email"
                    value={formData.email}
                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-300 ${errors.email ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                    type="email"
                    placeholder="Nhập email của bạn"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                      {errors.email}
                    </p>
                  )}
                </div>
              
                {/* Address Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Địa chỉ <span className="text-red-500">*</span>
                  </label>
                  <input
                    onChange={onChangeHandler}
                    name="street"
                    value={formData.street}
                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-300 ${errors.street ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                    type="text"
                    placeholder="Nhập địa chỉ của bạn"
                  />
                  {errors.street && (
                    <p className="text-red-500 text-xs mt-1 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                      {errors.street}
                    </p>
                  )}
                </div>
              
                {/* City and State Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Thành phố <span className="text-red-500">*</span>
                    </label>
                    <input
                      onChange={onChangeHandler}
                      name="city"
                      value={formData.city}
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-300 ${errors.city ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                      type="text"
                      placeholder="Nhập thành phố"
                    />
                    {errors.city && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        {errors.city}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tỉnh/Bang <span className="text-red-500">*</span>
                    </label>
                    <input
                      onChange={onChangeHandler}
                      name="state"
                      value={formData.state}
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-300 ${errors.state ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                      type="text"
                      placeholder="Nhập tỉnh/bang"
                    />
                    {errors.state && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        {errors.state}
                      </p>
                    )}
                  </div>
                </div>
              
                {/* Zipcode and Country Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mã bưu điện <span className="text-red-500">*</span>
                    </label>
                    <input
                      onChange={onChangeHandler}
                      name="zipcode"
                      value={formData.zipcode}
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-300 ${errors.zipcode ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                      type="text"
                      placeholder="Nhập mã bưu điện"
                    />
                    {errors.zipcode && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        {errors.zipcode}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quốc gia <span className="text-red-500">*</span>
                    </label>
                    <input
                      onChange={onChangeHandler}
                      name="country"
                      value={formData.country}
                      className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-300 ${errors.country ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                      type="text"
                      placeholder="Nhập quốc gia"
                    />
                    {errors.country && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        {errors.country}
                      </p>
                    )}
                  </div>
                </div>
              
                {/* Phone Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Số điện thoại <span className="text-red-500">*</span>
                  </label>
                  <input
                    onChange={onChangeHandler}
                    name="phone"
                    value={formData.phone}
                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 hover:border-blue-300 ${errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                    type="number"
                    placeholder="Nhập số điện thoại của bạn"
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-xs mt-1 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Payment & Cart */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <CartTotal 
                appliedCoupon={appliedCoupon} 
              />
              
              {/* Coupon Input */}
              <div className="mt-4">
                <CouponInput 
                  onCouponApplied={handleCouponApplied}
                  cartAmount={cartAmount}
                  cartItems={Object.keys(cartItems).map(productId => {
                    const product = products.find(p => p._id === productId);
                    return {
                      _id: productId,
                      ...product,
                      quantity: Object.values(cartItems[productId]).reduce((sum, qty) => sum + qty, 0),
                      sizes: cartItems[productId]
                    };
                  })}
                />
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
              {/* Header */}
              <div className='px-6 py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white'>
                <h2 className="text-xl font-bold mb-1">Phương thức thanh toán</h2>
                <p className="text-gray-100 text-sm">Chọn phương thức thanh toán phù hợp với bạn</p>
              </div>
              
              {/* Payment Methods */}
              <div className="p-6">
                <div className="space-y-3">
                  <div
                    onClick={() => setMethod('stripe')}
                    className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-lg ${
                      method === 'stripe' 
                        ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-500 shadow-md' 
                        : 'bg-white border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className={`w-5 h-5 border-2 rounded-full flex items-center justify-center transition-all duration-200 ${
                      method === 'stripe' ? 'border-blue-500' : 'border-gray-300'
                    }`}>
                      {method === 'stripe' && <div className="w-3 h-3 bg-blue-500 rounded-full"></div>}
                    </div>
                    <div className="flex-1 flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-lg">Thanh toán qua thẻ</p>
                        <p className="text-sm text-gray-600">Thanh toán an toàn với Visa, Mastercard, JCB</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">Bảo mật SSL</span>
                          <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full">Miễn phí</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div
                    onClick={() => setMethod('cod')}
                    className={`flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-lg ${
                      method === 'cod' 
                        ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-500 shadow-md' 
                        : 'bg-white border-gray-200 hover:border-green-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className={`w-5 h-5 border-2 rounded-full flex items-center justify-center transition-all duration-200 ${
                      method === 'cod' ? 'border-green-500' : 'border-gray-300'
                    }`}>
                      {method === 'cod' && <div className="w-3 h-3 bg-green-500 rounded-full"></div>}
                    </div>
                    <div className="flex-1 flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-lg">Thanh toán khi nhận hàng</p>
                        <p className="text-sm text-gray-600">Thanh toán bằng tiền mặt hoặc chuyển khoản</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-full">Phổ biến</span>
                          <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full">An toàn</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Order Button */}
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={handlePlaceOrder}
                    disabled={isProcessing || cartAmount === 0}
                    className={`w-full py-3 px-6 text-base font-semibold rounded-xl shadow-lg transition-all duration-300 transform ${
                      isProcessing || cartAmount === 0
                        ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 hover:scale-[1.02] focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
                    }`}
                    title={cartAmount === 0 ? 'Giỏ hàng trống' : ''}
                  >
                    {isProcessing ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>ĐANG XỬ LÝ...</span>
                      </div>
                    ) : cartAmount === 0 ? (
                      'GIỎ HÀNG TRỐNG'
                    ) : (
                      'ĐẶT HÀNG NGAY'
                    )}
                  </button>
                  
                  {cartAmount === 0 && (
                    <p className="text-red-500 text-sm mt-2 text-center flex items-center justify-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                      </svg>
                      Vui lòng thêm sản phẩm vào giỏ hàng trước khi đặt hàng
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PlaceOrder
