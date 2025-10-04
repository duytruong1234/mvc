import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, assigned, delivering, completed

  const backendUrl = 'http://localhost:4000'

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/shipper/orders`, {
        headers: { token }
      })
      
      if (response.data.success) {
        console.log('Debug Orders API response:', response.data.orders)
        setOrders(response.data.orders)
      } else {
        console.log('API failed:', response.data.message)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      toast.error('Không thể tải danh sách đơn hàng')
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await axios.post(`${backendUrl}/api/shipper/update-status`, {
        orderId,
        status
      }, {
        headers: { token }
      })
      
      if (response.data.success) {
        toast.success(response.data.message)
        fetchOrders() // Refresh orders
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error('Error updating status:', error)
      toast.error('Không thể cập nhật trạng thái đơn hàng')
    }
  }

  useEffect(() => {
    if (token) {
      fetchOrders()
    }
  }, [token])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Được gán':
      case 'Đã gán shipper':
        return 'bg-yellow-100 text-yellow-800'
      case 'Packing':
        return 'bg-orange-100 text-orange-800'
      case 'Shipped':
      case 'Out for delivery':
      case 'Đang giao':
        return 'bg-blue-100 text-blue-800'
      case 'Delivered':
      case 'Đã giao':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true
    if (filter === 'assigned') {
      // Bao gồm tất cả đơn hàng được gán nhưng chưa bắt đầu giao
      return ['Được gán', 'Đã gán shipper', 'Packing', 'Shipped'].includes(order.status)
    }
    if (filter === 'delivering') return ['Đang giao', 'Out for delivery'].includes(order.status)
    if (filter === 'completed') return ['Đã giao', 'Delivered'].includes(order.status)
    return true
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header - Modern Design */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Đơn hàng</h1>
              <p className="text-gray-600">Quản lý và theo dõi tất cả đơn hàng của bạn</p>
            </div>
          </div>
          <button
            onClick={fetchOrders}
            className="group relative bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-2">
              <svg className="w-5 h-5 group-hover:rotate-180 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Làm mới
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
          </button>
        </div>

        {/* Filters - Modern Design */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg p-6 border border-white/20">
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setFilter('all')}
              className={`group relative px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 overflow-hidden ${
                filter === 'all' 
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md'
              }`}
            >
              <span className="relative z-10 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                Tất cả ({orders.length})
              </span>
              {filter === 'all' && (
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-500 opacity-20"></div>
              )}
            </button>

            <button
              onClick={() => setFilter('assigned')}
              className={`group relative px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 overflow-hidden ${
                filter === 'assigned' 
                  ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md'
              }`}
            >
              <span className="relative z-10 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Được gán ({orders.filter(o => ['Được gán', 'Đã gán shipper', 'Packing', 'Shipped'].includes(o.status)).length})
              </span>
              {filter === 'assigned' && (
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-400 opacity-20"></div>
              )}
            </button>

            <button
              onClick={() => setFilter('delivering')}
              className={`group relative px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 overflow-hidden ${
                filter === 'delivering' 
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md'
              }`}
            >
              <span className="relative z-10 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Đang giao ({orders.filter(o => o.status === 'Đang giao' || o.status === 'Out for delivery').length})
              </span>
              {filter === 'delivering' && (
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-cyan-400 opacity-20"></div>
              )}
            </button>

            <button
              onClick={() => setFilter('completed')}
              className={`group relative px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-300 overflow-hidden ${
                filter === 'completed' 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md'
              }`}
            >
              <span className="relative z-10 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Đã giao ({orders.filter(o => o.status === 'Đã giao' || o.status === 'Delivered').length})
              </span>
              {filter === 'completed' && (
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 opacity-20"></div>
              )}
            </button>
          </div>
        </div>

        {/* Orders List - Modern Cards */}
        {filteredOrders.length === 0 ? (
          <div className="relative bg-white/80 backdrop-blur-lg rounded-3xl shadow-xl p-12 border border-white/20 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-gray-50/50 to-blue-50/30"></div>
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-gradient-to-br from-blue-400/10 to-indigo-500/10 rounded-full blur-3xl"></div>
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2-2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m13-8l-2 2m0 0l-2-2m2 2v2.5" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Không có đơn hàng nào</h3>
              <p className="text-gray-600 text-lg max-w-md mx-auto leading-relaxed">
                Hiện tại không có đơn hàng nào trong danh sách này. Hãy kiểm tra bộ lọc hoặc làm mới trang! 🔄
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <div key={order._id} className="group relative bg-white/80 backdrop-blur-lg rounded-3xl shadow-lg hover:shadow-2xl p-8 border border-white/20 transition-all duration-300 hover:scale-[1.02] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-blue-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br from-blue-400/10 to-indigo-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
                <div className="relative">
                  {/* Order Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                          Đơn hàng #{order._id?.slice(-6)}
                        </h3>
                        <p className="text-sm text-gray-600 flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {new Date(order.date).toLocaleDateString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit', 
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600 mb-2">{formatCurrency(order.amount)}</div>
                      <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold shadow-lg ${
                        order.status === 'Đã giao' || order.status === 'Delivered' ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' :
                        order.status === 'Đang giao' || order.status === 'Out for delivery' ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white' :
                        order.status === 'Được gán' || order.status === 'Đã gán shipper' ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white' :
                        'bg-gradient-to-r from-gray-500 to-gray-600 text-white'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Address Section */}
                  <div className="bg-gradient-to-r from-gray-50 to-blue-50/50 rounded-2xl p-6 mb-6 border border-gray-100/50">
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Địa chỉ giao hàng
                    </h4>
                    <div className="space-y-1 text-gray-700">
                      <p className="font-medium">{order.address?.firstName} {order.address?.lastName}</p>
                      <p className="text-sm">{order.address?.street}, {order.address?.city}</p>
                      <p className="text-sm text-gray-600">📞 {order.address?.phone}</p>
                    </div>
                  </div>

                  {/* Order Items */}
                  {order.items && order.items.length > 0 && (
                    <div className="bg-white/60 rounded-xl p-4 mb-6 border border-gray-100/50">
                      <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        Sản phẩm trong đơn
                      </h4>
                      <div className="space-y-3">
                        {order.items.map((item, index) => (
                          <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                                <span className="text-xs font-bold text-blue-600">{item.quantity}</span>
                              </div>
                              <span className="text-gray-700 font-medium">{item.name}</span>
                            </div>
                            <span className="text-gray-900 font-bold">{formatCurrency(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    {order.status === 'Được gán' && (
                      <button
                        onClick={() => updateOrderStatus(order._id, 'Đang giao')}
                        className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                      >
                        🚀 Bắt đầu giao hàng
                      </button>
                    )}
                    {order.status === 'Đang giao' && (
                      <button
                        onClick={() => updateOrderStatus(order._id, 'Đã giao')}
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                      >
                        ✅ Hoàn thành
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Orders