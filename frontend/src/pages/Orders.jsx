import React, { useContext, useState, useEffect, useCallback } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import { SafeImage } from '../components/SafeImage'
import OrderTracking from '../components/OrderTracking'
import InvoiceTemplate from '../components/InvoiceTemplate'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

const Orders = () => {
  const { backendUrl, token, setCartItems, clearCart } = useContext(ShopContext)
  const [orderData, setOrderData] = useState([])
  const [trackingOrderId, setTrackingOrderId] = useState(null)
  const [invoiceOrderId, setInvoiceOrderId] = useState(null)
  const navigate = useNavigate()

  // Function to open tracking modal
  const openTracking = (orderId) => {
    setTrackingOrderId(orderId)
  }

  // Function to close tracking modal
  const closeTracking = () => {
    setTrackingOrderId(null)
  }

  // Function to open invoice modal
  const openInvoice = (orderId) => {
    setInvoiceOrderId(orderId)
  }

  // Function to close invoice modal
  const closeInvoice = () => {
    setInvoiceOrderId(null)
  }

  // Function to print invoice with fresh data
  const printInvoice = async (order) => {
    try {
      // Fetch the latest order data before printing
      const response = await axios.post(backendUrl + '/api/order/userorders', {}, { headers: { token } });

      if (response.data.success) {
        // Find the specific order with updated data
        const updatedOrder = response.data.orders.find(o => o._id === order._id);
        const orderToPrint = updatedOrder || order;

        console.log('Printing invoice for order:', orderToPrint._id, 'Payment status:', orderToPrint.payment);

        const printWindow = window.open('', '_blank');
        const invoiceHtml = `
          <!DOCTYPE html>
          <html>
            <head>
              <title>Hóa đơn - ${orderToPrint._id}</title>
              <style>
                body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
                .invoice-container { max-width: 800px; margin: 0 auto; }
                .header { border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: start; }
                .logo { display: flex; align-items: center; gap: 12px; }
                .logo-icon { width: 32px; height: 32px; background-color: #2563eb; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 18px; }
                .invoice-title { text-align: right; }
                .info-section { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
                .info-box { background-color: #f9f9f9; padding: 15px; border-radius: 8px; }
                table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                th { background-color: #f5f5f5; font-weight: bold; }
                .total-section { background-color: #f9f9f9; padding: 15px; margin-top: 20px; border-radius: 8px; }
                .payment-status { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
                .paid { background-color: #dcfce7; color: #166534; }
                .unpaid { background-color: #fee2e2; color: #dc2626; }
                @media print { body { margin: 0; } }
              </style>
            </head>
            <body>
              <div class="invoice-container">
                <div class="header">
                  <div>
                    <div class="logo">
                      <div class="logo-icon">G</div>
                      <span style="font-size: 24px; font-weight: bold;">Safety</span>
                    </div>
                    <p style="color: #666; margin: 8px 0;">Thiết bị bảo hộ lao động chất lượng cao</p>
                    <p style="font-size: 12px; color: #999; margin: 0;">
                      Địa chỉ: 123 Đường ABC, Quận 1, TP.HCM<br/>
                      Điện thoại: (028) 1234 5678<br/>
                      Email: info@gsafety.vn
                    </p>
                  </div>
                  <div class="invoice-title">
                    <h1 style="color: #2563eb; margin: 0 0 8px 0; font-size: 32px;">HÓA ĐƠN</h1>
                    <p style="color: #666; margin: 4px 0;">Mã đơn hàng: #${orderToPrint._id?.slice(-8) || 'N/A'}</p>
                    <p style="color: #666; margin: 4px 0;">Ngày: ${new Date(orderToPrint.date || new Date()).toLocaleDateString('vi-VN')}</p>
                  </div>
                </div>

                <div class="info-section">
                  <div class="info-box">
                    <h3 style="margin: 0 0 12px 0; color: #333;">Thông tin khách hàng</h3>
                    <p><strong>${orderToPrint.address?.firstName || 'Khách hàng'} ${orderToPrint.address?.lastName || ''}</strong></p>
                    <p>${orderToPrint.address?.email || 'N/A'}</p>
                    <p>${orderToPrint.address?.phone || 'N/A'}</p>
                    <p>${orderToPrint.address?.street || 'N/A'}<br/>
                    ${orderToPrint.address?.city || 'N/A'}, ${orderToPrint.address?.state || 'N/A'}<br/>
                    ${orderToPrint.address?.zipcode || 'N/A'}, ${orderToPrint.address?.country || 'Việt Nam'}</p>
                  </div>
                  <div class="info-box">
                    <h3 style="margin: 0 0 12px 0; color: #333;">Thông tin đơn hàng</h3>
                    <p><strong>Trạng thái:</strong> ${orderToPrint.status || 'Đang xử lý'}</p>
                    <p><strong>Phương thức thanh toán:</strong> ${orderToPrint.paymentMethod || 'N/A'}</p>
                    <p><strong>Trạng thái thanh toán:</strong>
                      <span class="payment-status ${orderToPrint.payment ? 'paid' : 'unpaid'}">
                        ${orderToPrint.payment ? 'Đã thanh toán' : 'Chưa thanh toán'}
                      </span>
                    </p>
                  </div>
                </div>

                <table>
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th style="text-align: center;">Kích thước</th>
                      <th style="text-align: center;">Số lượng</th>
                      <th style="text-align: right;">Đơn giá</th>
                      <th style="text-align: right;">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${orderToPrint.items?.map(item => `
                      <tr>
                        <td>${item.name || 'Sản phẩm'}</td>
                        <td style="text-align: center;">${item.size || 'N/A'}</td>
                        <td style="text-align: center;">${item.quantity || 0}</td>
                        <td style="text-align: right;">${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price || 0)}</td>
                        <td style="text-align: right;">${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format((item.price || 0) * (item.quantity || 0))}</td>
                      </tr>
                    `).join('') || '<tr><td colspan="5" style="text-align: center;">Không có sản phẩm</td></tr>'}
                  </tbody>
                </table>

                <div class="total-section">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span>Tạm tính:</span>
                    <strong>${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(orderToPrint.items?.reduce((total, item) => total + (item.price * item.quantity), 0) || 0)}</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span>Phí vận chuyển:</span>
                    <strong>${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(30000)}</strong>
                  </div>
                  <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span>VAT (10%):</span>
                    <strong>${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format((orderToPrint.items?.reduce((total, item) => total + (item.price * item.quantity), 0) || 0) * 0.1)}</strong>
                  </div>
                  <hr style="margin: 12px 0; border: none; border-top: 2px solid #2563eb;">
                  <div style="display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; color: #2563eb;">
                    <span>TỔNG CỘNG:</span>
                    <span>${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(orderToPrint.amount || 0)}</span>
                  </div>
                </div>

                <div style="margin-top: 40px; text-align: center; color: #666; font-size: 12px;">
                  <p>Cảm ơn quý khách đã mua hàng tại G Safety!</p>
                  <p>Mọi thắc mắc xin liên hệ: (028) 1234 5678 hoặc info@gsafety.vn</p>
                </div>
              </div>
              <script>
                window.onload = function() {
                  window.print();
                  window.onafterprint = function() {
                    window.close();
                  };
                };
              </script>
            </body>
          </html>
        `;

        printWindow.document.write(invoiceHtml);
        printWindow.document.close();
      } else {
        // Fallback to original order data if fetch fails
        console.warn('Could not fetch latest order data, using cached data');
        printOriginalInvoice(order);
      }
    } catch (error) {
      console.error('Error fetching latest order data:', error);
      // Fallback to original order data
      printOriginalInvoice(order);
    }
  };

  // Fallback function for original invoice printing
  const printOriginalInvoice = (order) => {
    const printWindow = window.open('', '_blank');
    const invoiceHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Hóa đơn - ${order._id}</title>
          <style>
            body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
            .invoice-container { max-width: 800px; margin: 0 auto; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f5f5f5; }
            .header { border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 20px; }
            .total-section { background-color: #f9f9f9; padding: 15px; margin-top: 20px; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            ${document.getElementById('invoice-content').innerHTML}
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(invoiceHtml);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  }

  // Function to check if user can review a product
  const canReviewProduct = (order) => {
    return order.status === 'Delivered'
  }

  // Function to navigate to product review
  const goToProductReview = (productId) => {
    navigate(`/product/${productId}#reviews`)
  }

  const loadOrderData = useCallback(async () => {
    try {
      console.log('=== LOAD ORDER DATA DEBUG ===');
      console.log('token:', token);
      console.log('backendUrl:', backendUrl);

      if (!token) {
        console.log('No token, returning null');
        return null
      }

      const response = await axios.post(backendUrl + '/api/order/userorders', {}, { headers: { token } });
      console.log('Response from userorders API:', response.data);

      if (response.data.success) {
        console.log('Orders found:', response.data.orders.length);
        console.log('Sample order payment status:', response.data.orders[0]?.payment, response.data.orders[0]?.paymentMethod);
        setOrderData(response.data.orders.reverse())
      } else {
        console.log('API returned success: false', response.data.message);
      }
    } catch (error) {
      console.log('Error loading orders:', error)
      console.log('Error response:', error.response?.data);
    }
  }, [backendUrl, token])

  useEffect(() => {
    const handlePaymentVerification = async () => {
      try {
        // Check for payment success/failure from URL params
        const urlParams = new URLSearchParams(window.location.search);
        const success = urlParams.get('success');
        const orderId = urlParams.get('orderId');

        console.log('=== PAYMENT VERIFICATION DEBUG ===');
        console.log('URL params - success:', success, 'orderId:', orderId);
        console.log('Token available:', !!token);

        if (success === 'true' && orderId && token) {
          try {
            console.log('Verifying payment for order:', orderId);
            console.log('Token available:', !!token);

            // Call verify payment API
            const response = await axios.post(
              backendUrl + '/api/order/verify',
              {
                orderId,
                paymentStatus: 'success'
              },
              { headers: { token } }
            );

            console.log('Verify payment response:', response.data);

            if (response.data.success) {
              console.log('Payment verified successfully');
              // Payment successful - clear cart and show success message
              setCartItems({});
              clearCart(); // Also clear from backend
              toast.success('Thanh toán thành công! Đơn hàng của bạn đã được xác nhận.');

              // Wait a bit for the database to update, then reload order data
              setTimeout(async () => {
                await loadOrderData();
              }, 1000);
            } else {
              console.log('Payment verification failed:', response.data.message);
              toast.error('Lỗi xác nhận thanh toán: ' + response.data.message);
            }
          } catch (error) {
            console.error('Error verifying payment:', error);
            console.error('Error details:', error.response?.data);
            if (error.response?.status === 401) {
              toast.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
            } else {
              toast.error('Lỗi khi xác nhận thanh toán: ' + (error.response?.data?.message || error.message));
            }
          }

          // Clean URL by removing query parameters
          window.history.replaceState({}, document.title, window.location.pathname);
        } else if (success === 'false') {
          // Payment failed
          toast.error('Thanh toán thất bại. Vui lòng thử lại.');
          // Clean URL by removing query parameters
          window.history.replaceState({}, document.title, window.location.pathname);
        } else if (success === 'true' && orderId && !token) {
          // User not logged in but payment was successful
          console.log('Payment successful but no token available');
          toast.warning('Thanh toán thành công. Vui lòng đăng nhập để xem đơn hàng.');
          // Clean URL by removing query parameters
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      } catch (error) {
        console.error('Error in payment verification:', error);
      }
    };

    // Only handle payment verification if we have necessary data
    if (token) {
      handlePaymentVerification();
    }

    // Then load order data
    loadOrderData();
  }, [loadOrderData, setCartItems, clearCart, backendUrl, token])

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-800 border-gray-300'
      case 'Order Placed':
        return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'Packing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'Shipped':
        return 'bg-purple-100 text-purple-800 border-purple-300'
      case 'Out for delivery':
        return 'bg-orange-100 text-orange-800 border-orange-300'
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Order Placed':
        return '📦'
      case 'Packing':
        return '🔄'
      case 'Shipped':
        return '🚚'
      case 'Out for delivery':
        return '🚴'
      case 'Delivered':
        return '✅'
      default:
        return '⏳'
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Header Section */}
      <div className='bg-white border-b border-gray-200'>
        <div className='px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw] py-8'>
          <div className='text-center mb-6'>
            <Title text1={'ĐƠN HÀNG'} text2={'CỦA TÔI'} />
            <p className='text-gray-600 mt-2 text-sm sm:text-base'>Theo dõi và quản lý tất cả đơn hàng của bạn</p>
          </div>

          {/* Stats Cards */}
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto'>
            <div className='bg-white rounded-lg p-4 border border-gray-200'>
              <div className='text-center'>
                <div className='text-2xl mb-1'>📦</div>
                <div className='text-xl font-bold text-gray-800'>{orderData.length}</div>
                <div className='text-xs text-gray-600'>Tổng đơn</div>
              </div>
            </div>
            <div className='bg-white rounded-lg p-4 border border-gray-200'>
              <div className='text-center'>
                <div className='text-2xl mb-1'>✅</div>
                <div className='text-xl font-bold text-green-600'>{orderData.filter(o => o.status === 'Delivered').length}</div>
                <div className='text-xs text-gray-600'>Hoàn thành</div>
              </div>
            </div>
            <div className='bg-white rounded-lg p-4 border border-gray-200'>
              <div className='text-center'>
                <div className='text-2xl mb-1'>🚚</div>
                <div className='text-xl font-bold text-blue-600'>{orderData.filter(o => ['Shipped', 'Out for delivery'].includes(o.status)).length}</div>
                <div className='text-xs text-gray-600'>Đang giao</div>
              </div>
            </div>
            <div className='bg-white rounded-lg p-4 border border-gray-200'>
              <div className='text-center'>
                <div className='text-2xl mb-1'>⏳</div>
                <div className='text-xl font-bold text-orange-600'>{orderData.filter(o => ['Order Placed', 'Packing'].includes(o.status)).length}</div>
                <div className='text-xs text-gray-600'>Đang xử lý</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className='px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw] py-8'>
        <div className='max-w-6xl mx-auto'>
          {orderData && orderData.length > 0 ? (
            <div className='space-y-4'>
              {orderData.map((order, index) => (
                <div key={order._id || index} className='bg-white rounded-lg border border-gray-200 overflow-hidden'>
                  {/* Order Header */}
                  <div className='bg-gray-100 p-4 border-b border-gray-200'>
                    <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
                      <div className='flex items-center gap-4'>
                        <div className='w-10 h-10 bg-gray-200 rounded flex items-center justify-center text-lg'>
                          📦
                        </div>
                        <div>
                          <div className='text-lg font-semibold'>Đơn hàng #{order._id?.slice(-8)?.toUpperCase()}</div>
                          <div className='text-gray-600 text-sm'>{formatDate(order.date)}</div>
                        </div>
                      </div>
                      <div className='flex items-center gap-3'>
                        <div className={`px-3 py-1 rounded text-sm font-medium ${getStatusColor(order.status)}`}>
                          <span className='mr-1'>{getStatusIcon(order.status)}</span>
                          {order.status || 'Đang xử lý'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className='p-4'>
                    {order.items && order.items.length > 0 ? (
                      <div className='space-y-3'>
                        {order.items.map((item, itemIndex) => (
                          <div key={itemIndex} className='flex items-center gap-4 p-3 bg-gray-50 rounded border border-gray-100'>
                            {/* Product Image */}
                            <div className='flex-shrink-0'>
                              <div className='w-16 h-16 bg-gray-100 rounded overflow-hidden border border-gray-200'>
                                <SafeImage
                                  className='w-full h-full object-cover'
                                  src={item.image && item.image[0] ? item.image[0] : ''}
                                  alt={item.name || 'Product image'}
                                />
                              </div>
                            </div>

                            {/* Product Info */}
                            <div className='flex-1 min-w-0'>
                              <h3 className='text-base font-medium text-gray-900 mb-1 truncate'>{item.name || 'Unnamed Product'}</h3>
                              <div className='flex flex-wrap items-center gap-3 text-sm text-gray-600'>
                                <div className='flex items-center gap-1'>
                                  <span className='font-medium text-gray-900'>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price || 0)}</span>
                                </div>
                                <div className='flex items-center gap-1'>
                                  <span className='text-gray-500'>×</span>
                                  <span className='font-medium'>{item.quantity || 0}</span>
                                </div>
                                {item.size && (
                                  <div className='flex items-center gap-1'>
                                    <span className='text-gray-500'>Size:</span>
                                    <span className='font-medium bg-gray-200 px-2 py-1 rounded text-xs'>{item.size}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Item Total */}
                            <div className='flex-shrink-0 text-right'>
                              <div className='text-base font-semibold text-gray-900'>
                                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format((item.price || 0) * (item.quantity || 0))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className='text-center py-6 text-gray-500'>
                        <div className='text-3xl mb-2'>📦</div>
                        <p className='text-sm'>Không có sản phẩm trong đơn hàng này</p>
                      </div>
                    )}

                    {/* Order Footer */}
                    <div className='border-t border-gray-200 pt-4 mt-4'>
                      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
                        <div className='flex items-center gap-4 text-sm text-gray-600'>
                          <div className='flex items-center gap-2'>
                            <span className='text-gray-500'>📅</span>
                            <span>{formatDate(order.date)}</span>
                          </div>
                          <div className='flex items-center gap-2'>
                            <span className='text-gray-500'>💳</span>
                            <span>{order.paymentMethod || 'N/A'}</span>
                          </div>
                          <div className='flex items-center gap-2'>
                            <span className={`w-2 h-2 rounded-full ${order.payment ? 'bg-green-500' : 'bg-red-500'}`}></span>
                            <span className={order.payment ? 'text-green-600' : 'text-red-600'}>
                              {order.payment ? 'Đã thanh toán' : 'Chưa thanh toán'}
                            </span>
                          </div>
                        </div>

                        <div className='flex items-center gap-3'>
                          {/* Order Total */}
                          <div className='text-right'>
                            <div className='text-sm text-gray-600 mb-1'>Tổng tiền</div>
                            <div className='text-xl font-bold text-gray-900'>
                              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.amount)}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className='flex gap-2'>
                            <button
                              onClick={() => openTracking(order._id)}
                              className='bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded font-medium flex items-center gap-1'
                            >
                              <span>📍</span>
                              <span>Theo dõi</span>
                            </button>
                            <button
                              onClick={() => openInvoice(order._id)}
                              className='bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded font-medium flex items-center gap-1'
                            >
                              <span>📄</span>
                              <span>Hóa đơn</span>
                            </button>
                            {canReviewProduct(order) && order.items?.[0]?._id && (
                              <button
                                onClick={() => goToProductReview(order.items[0]._id)}
                                className='bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-2 rounded font-medium flex items-center gap-1'
                              >
                                <span>⭐</span>
                                <span>Đánh giá</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className='text-center py-12'>
              <div className='w-20 h-20 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl'>
                📦
              </div>
              <h3 className='text-xl font-semibold text-gray-700 mb-2'>Chưa có đơn hàng nào</h3>
              <p className='text-gray-500 text-base mb-4'>Bạn chưa đặt đơn hàng nào. Hãy bắt đầu mua sắm!</p>
              <button
                onClick={() => navigate('/collection')}
                className='bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-medium'
              >
                Khám phá sản phẩm
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Order Tracking Modal */}
      {trackingOrderId && (
        <OrderTracking
          orderId={trackingOrderId}
          onClose={closeTracking}
        />
      )}

      {/* Invoice Modal */}
      {invoiceOrderId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-y-auto w-full">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span className='text-2xl'>📄</span>
                Hóa đơn đơn hàng
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const order = orderData.find(o => o._id === invoiceOrderId);
                    if (order) printInvoice(order);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium flex items-center gap-1"
                >
                  <span>🖨️</span>
                  <span>In hóa đơn</span>
                </button>
                <button
                  onClick={closeInvoice}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded font-medium flex items-center gap-1"
                >
                  <span>✕</span>
                  <span>Đóng</span>
                </button>
              </div>
            </div>
            <div id="invoice-content" className="p-4">
              {(() => {
                const order = orderData.find(o => o._id === invoiceOrderId);
                return order ? <InvoiceTemplate order={order} isPreview={true} /> : null;
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Orders