import React from 'react'
import { useEffect, useState } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [expandedOrders, setExpandedOrders] = useState(new Set())
  const token = localStorage.getItem('token');
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  // Hàm fetchOrders dùng useCallback để tránh dependency thay đổi liên tục
  const fetchOrders = React.useCallback(async () => {
    try {
      const response = await axios.post(backendUrl + '/api/order/list', {}, { headers: { token } });
      if (response.data.success) {
        setOrders(response.data.orders);
      } else {
        toast.error(response.data.message);
      }
    } catch {
      toast.error('Lỗi khi lấy danh sách đơn hàng!');
    }
  }, [backendUrl, token]);

  // Hàm xử lý thay đổi trạng thái
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await axios.post(
        backendUrl + '/api/order/status',
        { orderId, status: newStatus },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success('Cập nhật trạng thái thành công!');
        fetchOrders();
      } else {
        toast.error(response.data.message);
      }
    } catch {
      toast.error('Lỗi khi cập nhật trạng thái!');
    }
  };

  // Hàm hủy đơn hàng
  const handleCancelOrder = async (orderId) => {
    const reason = prompt('Vui lòng nhập lý do hủy đơn hàng:');
    if (!reason) {
      toast.error('Vui lòng nhập lý do hủy đơn hàng');
      return;
    }

    try {
      const response = await axios.post(
        backendUrl + '/api/order/cancel',
        { orderId, reason },
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success('Đã hủy đơn hàng và hoàn lại kho thành công!');
        fetchOrders();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error('Lỗi khi hủy đơn hàng!');
    }
  };

  // Toggle expanded state for order details
  const toggleOrderExpansion = (orderId) => {
    const newExpanded = new Set(expandedOrders);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrders(newExpanded);
  };

  // Lấy màu sắc cho trạng thái
  const getStatusColor = (status) => {
    const colors = {
      'Order Placed': 'bg-blue-100 text-blue-800',
      'Packing': 'bg-yellow-100 text-yellow-800',
      'Shipped': 'bg-purple-100 text-purple-800',
      'Out for delivery': 'bg-orange-100 text-orange-800',
      'Delivered': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  // Lấy text trạng thái bằng tiếng Việt
  const getStatusText = (status) => {
    const statusTexts = {
      'Order Placed': 'Đặt hàng',
      'Packing': 'Đang đóng gói',
      'Shipped': 'Đã giao shipper',
      'Out for delivery': 'Đang giao hàng',
      'Delivered': 'Đã giao',
      'Cancelled': 'Đã hủy'
    };
    return statusTexts[status] || status;
  };

  // Tính toán thống kê đơn hàng
  const getOrderStats = () => {
    const stats = {
      total: orders.length,
      pending: orders.filter(o => o.status === 'Order Placed').length,
      packing: orders.filter(o => o.status === 'Packing').length,
      shipped: orders.filter(o => o.status === 'Shipped').length,
      outForDelivery: orders.filter(o => o.status === 'Out for delivery').length,
      delivered: orders.filter(o => o.status === 'Delivered').length,
      cancelled: orders.filter(o => o.status === 'Cancelled').length
    };
    return stats;
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const stats = getOrderStats();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">


        {/* Thống kê */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm border p-3 sm:p-4 text-center">
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-xs sm:text-sm text-gray-600">Tổng đơn</div>
          </div>
          <div className="bg-blue-50 rounded-lg shadow-sm border p-3 sm:p-4 text-center">
            <div className="text-xl sm:text-2xl font-bold text-blue-600">{stats.pending}</div>
            <div className="text-xs sm:text-sm text-gray-600">Chờ xử lý</div>
          </div>
          <div className="bg-yellow-50 rounded-lg shadow-sm border p-3 sm:p-4 text-center">
            <div className="text-xl sm:text-2xl font-bold text-yellow-600">{stats.packing}</div>
            <div className="text-xs sm:text-sm text-gray-600">Đang đóng gói</div>
          </div>
          <div className="bg-purple-50 rounded-lg shadow-sm border p-3 sm:p-4 text-center">
            <div className="text-xl sm:text-2xl font-bold text-purple-600">{stats.shipped}</div>
            <div className="text-xs sm:text-sm text-gray-600">Đã giao shipper</div>
          </div>
          <div className="bg-orange-50 rounded-lg shadow-sm border p-3 sm:p-4 text-center">
            <div className="text-xl sm:text-2xl font-bold text-orange-600">{stats.outForDelivery}</div>
            <div className="text-xs sm:text-sm text-gray-600">Đang giao</div>
          </div>
          <div className="bg-green-50 rounded-lg shadow-sm border p-3 sm:p-4 text-center">
            <div className="text-xl sm:text-2xl font-bold text-green-600">{stats.delivered}</div>
            <div className="text-xs sm:text-sm text-gray-600">Đã giao</div>
          </div>
          <div className="bg-red-50 rounded-lg shadow-sm border p-3 sm:p-4 text-center">
            <div className="text-xl sm:text-2xl font-bold text-red-600">{stats.cancelled}</div>
            <div className="text-xs sm:text-sm text-gray-600">Đã hủy</div>
          </div>
        </div>

        {/* Danh sách đơn hàng */}
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
              <div className="text-gray-400 text-6xl mb-4">📦</div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">Không có đơn hàng nào</h3>
              <p className="text-gray-500">Chưa có đơn hàng nào được đặt</p>
            </div>
          ) : (
            orders.map(order => (
              <div key={order._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                {/* Header đơn hàng */}
                <div className="bg-gray-50 px-4 sm:px-6 py-4 border-b border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        📦
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-gray-900 text-sm sm:text-base truncate">
                          Đơn hàng #{order._id.slice(-8).toUpperCase()}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600">
                          {new Date(order.date).toLocaleDateString('vi-VN')}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
                      <span className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                      <button
                        onClick={() => toggleOrderExpansion(order._id)}
                        className="text-gray-500 hover:text-gray-700 p-1 flex-shrink-0"
                      >
                        <svg className={`w-5 h-5 transition-transform ${expandedOrders.has(order._id) ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Chi tiết đơn hàng */}
                <div className={`px-4 sm:px-6 py-4 ${expandedOrders.has(order._id) ? 'block' : 'hidden'}`}>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                    {/* Thông tin khách hàng */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-900 text-lg border-b pb-2">Khách hàng</h3>
                      <div className="space-y-2 text-sm">
                        <div className="font-medium text-gray-900">
                          {order.address?.firstName} {order.address?.lastName}
                        </div>
                        <div className="text-gray-600">{order.address?.email}</div>
                        <div className="text-gray-600">{order.address?.phone}</div>
                        <div className="text-gray-600">
                          {order.address?.street}<br/>
                          {order.address?.city}, {order.address?.state}<br/>
                          {order.address?.zipcode}
                        </div>
                      </div>
                    </div>

                    {/* Sản phẩm */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-900 text-lg border-b pb-2">
                        Sản phẩm ({order.items?.length || 0})
                      </h3>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-sm border-b pb-2">
                            <div className="flex-1">
                              <div className="font-medium">{item.name}</div>
                              <div className="text-gray-600">Size: {item.size} × {item.quantity}</div>
                            </div>
                            <div className="font-medium text-right">
                              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Thanh toán & Hành động */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-900 text-lg border-b pb-2">Thanh toán</h3>

                      {/* Thông tin thanh toán */}
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Phương thức:</span>
                          <span className="font-medium">{order.paymentMethod}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Trạng thái:</span>
                          <span className={`font-medium ${order.payment ? 'text-green-600' : 'text-red-600'}`}>
                            {order.payment ? 'Đã thanh toán' : 'Chưa thanh toán'}
                          </span>
                        </div>

                        <div className="border-t pt-2 mt-3">
                          <div className="flex justify-between font-semibold text-lg">
                            <span>Tổng cộng:</span>
                            <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.amount)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Hành động */}
                      <div className="space-y-3 pt-4 border-t">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Cập nhật trạng thái
                          </label>
                          <select
                            value={order.status}
                            className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-2 focus:ring-blue-500"
                            onChange={e => handleStatusChange(order._id, e.target.value)}
                            disabled={order.status === 'Cancelled' || order.status === 'Delivered'}
                          >
                            <option value="Order Placed">Đặt hàng</option>
                            <option value="Packing">Đang đóng gói</option>
                            <option value="Shipped">Đã giao shipper</option>
                            <option value="Out for delivery">Đang giao hàng</option>
                            <option value="Delivered">Đã giao</option>
                            <option value="Cancelled">Đã hủy</option>
                          </select>
                        </div>

                        {order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                          <button
                            onClick={() => handleCancelOrder(order._id)}
                            className="w-full px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                          >
                            Hủy đơn hàng
                          </button>
                        )}

                        {order.status === 'Cancelled' && order.cancelReason && (
                          <div className="bg-red-50 p-3 rounded-md text-sm">
                            <div className="font-medium text-red-800">Lý do hủy:</div>
                            <div className="text-red-700 mt-1">{order.cancelReason}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Orders