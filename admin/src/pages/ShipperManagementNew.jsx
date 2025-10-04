import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { backendUrl } from '../config/config'

const ShipperManagement = ({ token }) => {
  const [shippers, setShippers] = useState([])
  const [availableShippers, setAvailableShippers] = useState([])
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [_selectedShipper, setSelectedShipper] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [newShipper, setNewShipper] = useState({
    name: '',
    phone: '',
    email: '',
    password: ''
  })

  // Toast notification
  const showToast = useCallback((message, type = 'info') => {
    const toast = document.createElement('div')
    toast.className = `fixed top-4 right-4 p-4 rounded-lg text-white z-50 transition-all duration-300 ${
      type === 'success' ? 'bg-green-500' : 
      type === 'error' ? 'bg-red-500' : 
      type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
    }`
    toast.textContent = message
    document.body.appendChild(toast)
    
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast)
      }
    }, 4000)
  }, [])

  // ========== API CALLS ==========

  // Lấy tất cả shipper với thống kê
  const fetchShippers = useCallback(async () => {
    if (!token) return
    try {
      setLoading(true)
      const response = await axios.get(`${backendUrl}/api/shipper-management/list`, {
        headers: { token }
      })
      
      if (response.data.success) {
        setShippers(response.data.shippers)
        // Cập nhật thống kê cơ bản
        const basicStats = {
          total: response.data.total,
          available: response.data.available,
          busy: response.data.busy
        }
        setStats(prev => ({ ...prev, ...basicStats }))
      } else {
        showToast(response.data.message, 'error')
      }
    } catch (error) {
      console.error('Error fetching shippers:', error)
      showToast('Lỗi khi tải danh sách shipper', 'error')
    } finally {
      setLoading(false)
    }
  }, [token, showToast])

  // Lấy shipper rảnh
  const fetchAvailableShippers = useCallback(async () => {
    if (!token) return
    try {
      const response = await axios.get(`${backendUrl}/api/shipper-management/available`, {
        headers: { token }
      })
      
      if (response.data.success) {
        setAvailableShippers(response.data.shippers)
      }
    } catch (error) {
      console.error('Error fetching available shippers:', error)
    }
  }, [token])

  // Lấy thống kê tổng quan
  const fetchStats = useCallback(async () => {
    if (!token) return
    try {
      const response = await axios.get(`${backendUrl}/api/shipper-management/statistics`, {
        headers: { token }
      })
      
      if (response.data.success) {
        setStats(response.data.stats)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }, [token])

  // Lấy đơn hàng chờ giao
  const fetchPendingOrders = useCallback(async () => {
    if (!token) return
    try {
      const response = await axios.post(`${backendUrl}/api/order/list`, {}, {
        headers: { token }
      })
      
      if (response.data.success) {
        // Lọc các đơn hàng chờ giao (bao gồm cả đã gán shipper nhưng chưa hoàn thành)
        const pendingOrders = response.data.orders.filter(order => {
          const validStatuses = [
            'Order Placed', 'Đặt hàng', 'Đã xác nhận', 
            'Được gán', 'Đang giao', 'Packing', 'Shipped', 'Out for delivery'
          ]
          const notCompletedStatuses = !['Delivered', 'Đã giao', 'Cancelled', 'Đã hủy'].includes(order.status)
          return validStatuses.includes(order.status) && notCompletedStatuses
        })
        
        console.log('Debug: Pending orders with shipper info:', pendingOrders.map(o => ({
          id: o._id,
          status: o.status,
          assignedShipper: o.assignedShipper || 'null'
        })))
        
        setOrders(pendingOrders)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      showToast('Lỗi khi tải danh sách đơn hàng', 'error')
    }
  }, [token, showToast])

  // Thêm shipper mới
  const handleAddShipper = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!newShipper.name.trim()) {
      showToast('Vui lòng nhập tên shipper', 'warning')
      return
    }
    
    if (!newShipper.phone.trim()) {
      showToast('Vui lòng nhập số điện thoại', 'warning')
      return
    }

    if (!newShipper.email.trim()) {
      showToast('Vui lòng nhập email', 'warning')
      return
    }

    if (!newShipper.password.trim()) {
      showToast('Vui lòng nhập mật khẩu', 'warning')
      return
    }

    if (newShipper.password.length < 6) {
      showToast('Mật khẩu phải có ít nhất 6 ký tự', 'warning')
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(newShipper.email.trim())) {
      showToast('Email không hợp lệ', 'warning')
      return
    }

    // Phone validation
    const phoneRegex = /^[0-9+\-\s()]{10,}$/
    if (!phoneRegex.test(newShipper.phone.trim())) {
      showToast('Số điện thoại không hợp lệ', 'warning')
      return
    }

    try {
      setLoading(true)
      const response = await axios.post(`${backendUrl}/api/shipper-management/create`, 
        {
          name: newShipper.name.trim(),
          phone: newShipper.phone.trim(),
          email: newShipper.email.trim(),
          password: newShipper.password.trim()
        }, 
        { headers: { token } }
      )
      
      if (response.data.success) {
        showToast('Thêm shipper thành công', 'success')
        setNewShipper({ name: '', phone: '', email: '', password: '' })
        setShowAddForm(false)
        fetchShippers()
        fetchAvailableShippers()
      } else {
        showToast(response.data.message, 'error')
      }
    } catch (error) {
      console.error('Error adding shipper:', error)
      showToast('Lỗi khi thêm shipper', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Gán đơn hàng cho shipper
  const handleAssignOrder = async (shipperId, orderId) => {
    try {
      setLoading(true)
      const response = await axios.post(`${backendUrl}/api/shipper-management/assign-order`, 
        { shipperId, orderId }, 
        { headers: { token } }
      )
      
      if (response.data.success) {
        showToast(response.data.message, 'success')
        setShowAssignModal(false)
        setSelectedOrder(null)
        
        // Refresh tất cả data để đồng bộ
        await Promise.all([
          fetchShippers(),
          fetchAvailableShippers(), 
          fetchPendingOrders(),
          fetchStats()
        ])
      } else {
        showToast(response.data.message, 'error')
      }
    } catch (error) {
      console.error('Error assigning order:', error)
      showToast('Lỗi khi gán đơn hàng', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Hủy phân công đơn hàng
  const handleUnassignOrder = async (shipperId, orderId) => {
    if (!confirm('Bạn có chắc muốn hủy phân công đơn hàng này?')) return

    try {
      setLoading(true)
      const response = await axios.post(`${backendUrl}/api/shipper-management/unassign-order`, 
        { shipperId, orderId, reason: 'Admin hủy phân công' }, 
        { headers: { token } }
      )
      
      if (response.data.success) {
        showToast(response.data.message, 'success')
        
        // Refresh tất cả data để đồng bộ
        await Promise.all([
          fetchShippers(),
          fetchAvailableShippers(),
          fetchPendingOrders(), 
          fetchStats()
        ])
      } else {
        showToast(response.data.message, 'error')
      }
    } catch (error) {
      console.error('Error unassigning order:', error)
      showToast('Lỗi khi hủy phân công', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Xóa shipper
  const handleRemoveShipper = async (shipperId, shipperName) => {
    if (!confirm(`Bạn có chắc muốn xóa shipper ${shipperName}?`)) return

    try {
      setLoading(true)
      const response = await axios.delete(`${backendUrl}/api/shipper-management/remove`, {
        headers: { token },
        data: { shipperId }
      })
      
      if (response.data.success) {
        showToast(response.data.message, 'success')
        fetchShippers()
        fetchAvailableShippers()
      } else {
        showToast(response.data.message, 'error')
      }
    } catch (error) {
      console.error('Error removing shipper:', error)
      showToast('Lỗi khi xóa shipper', 'error')
    } finally {
      setLoading(false)
    }
  }

  // ========== EFFECTS ==========
  useEffect(() => {
    if (token) {
      fetchShippers()
      fetchAvailableShippers()
      fetchPendingOrders()
      fetchStats()
    }
  }, [token, fetchShippers, fetchAvailableShippers, fetchPendingOrders, fetchStats])

  // ========== RENDER HELPERS ==========
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Modern Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Quản Lý Shipper
              </h1>
              <p className="text-gray-600 mt-1">Theo dõi và quản lý đội ngũ giao hàng của bạn</p>
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="group relative bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-700 hover:via-blue-800 hover:to-indigo-800 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 flex items-center gap-3 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
              <svg className="w-5 h-5 transform group-hover:rotate-90 group-hover:scale-110 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span className="relative z-10">Thêm Shipper Mới</span>
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </div>

      {/* Modern Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-blue-50 p-6 rounded-lg shadow-sm border border-blue-200 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-700 text-sm font-medium mb-1">Tổng Shipper</p>
                <p className="text-blue-900 text-3xl font-bold">{stats.totalShippers}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-green-50 p-6 rounded-lg shadow-sm border border-green-200 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-700 text-sm font-medium mb-1">Sẵn sàng</p>
                <p className="text-green-900 text-3xl font-bold">{stats.availableShippers}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-yellow-50 p-6 rounded-lg shadow-sm border border-yellow-200 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-700 text-sm font-medium mb-1">Đang bận</p>
                <p className="text-yellow-900 text-3xl font-bold">{stats.busyShippers}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 p-6 rounded-lg shadow-sm border border-purple-200 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-700 text-sm font-medium mb-1">Tỷ lệ sử dụng</p>
                <p className="text-purple-900 text-3xl font-bold">{stats.utilizationRate}%</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Modern Shipper List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                  Danh sách Shipper
                </h2>
                <span className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                  {shippers.length} shipper
                </span>
              </div>
            </div>
            <div className="p-6">
              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
                  <p className="mt-4 text-gray-600 font-medium">Đang tải danh sách shipper...</p>
                </div>
              ) : shippers.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m13-8l-2 2m0 0l-2-2m2 2v2.5" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có shipper nào</h3>
                  <p className="text-gray-600">Hãy thêm shipper đầu tiên để bắt đầu quản lý đội ngũ giao hàng.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {shippers.map((shipper) => (
                    <div key={shipper._id} className="group bg-gradient-to-r from-white to-gray-50 border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-blue-200 transition-all duration-300 transform hover:-translate-y-0.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="relative">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                              <span className="text-white font-bold text-lg">
                                {shipper.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${shipper.status === 'rảnh' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg">{shipper.name}</h3>
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              {shipper.phone}
                            </p>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                              </svg>
                              {shipper.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                shipper.status === 'rảnh' 
                                  ? 'bg-green-100 text-green-800 border border-green-200' 
                                  : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                              }`}>
                                {shipper.status}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600 space-y-1">
                              <div className="flex items-center gap-1">
                                <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="font-medium">{shipper.totalDeliveries} đơn</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                                <span className="font-medium">{shipper.successRate}% thành công</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => setSelectedShipper(shipper)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200 group"
                              title="Xem lịch sử"
                            >
                              <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleRemoveShipper(shipper._id, shipper.name)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
                              disabled={shipper.status === 'đang giao'}
                              title="Xóa shipper"
                            >
                              <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Current Order */}
                      {shipper.currentOrder && (
                        <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                          <div className="flex justify-between items-center">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                                <p className="text-sm font-semibold text-blue-900">Đơn đang giao</p>
                              </div>
                              <p className="text-sm text-blue-700 font-medium">
                                {formatCurrency(shipper.currentOrder.amount)} - {shipper.currentOrder.address?.street}
                              </p>
                              <p className="text-xs text-blue-600 mt-1">
                                #{shipper.currentOrder._id.slice(-6)}
                              </p>
                            </div>
                            <button
                              onClick={() => handleUnassignOrder(shipper._id, shipper.currentOrder._id)}
                              className="flex items-center gap-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors duration-200 shadow-sm"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                              Hủy giao
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modern Pending Orders */}
        <div>
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  Đơn hàng chờ giao
                </h2>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                  orders.length > 0 
                    ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {orders.length} đơn
                </span>
              </div>
            </div>
            <div className="p-6">
              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Tất cả đơn hàng đã được xử lý</h3>
                  <p className="text-gray-600">Không có đơn hàng nào đang chờ giao.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order._id} className="group bg-gradient-to-r from-white to-orange-50 border border-orange-200 rounded-xl p-4 hover:shadow-lg hover:border-orange-300 transition-all duration-300 transform hover:-translate-y-0.5">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex items-center gap-2">
                              <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                              </svg>
                              <p className="font-bold text-gray-900 text-lg">
                                #{order._id.slice(-6)}
                              </p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              order.status === 'Được gán' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                              order.status === 'Đang giao' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                              order.status === 'Order Placed' ? 'bg-gray-100 text-gray-800 border border-gray-200' :
                              'bg-green-100 text-green-800 border border-green-200'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                              </svg>
                              <span className="font-semibold text-gray-900">{formatCurrency(order.amount)}</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-1 mt-2">
                            <svg className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <p className="text-sm text-gray-600 leading-relaxed">
                              {order.address?.street}
                            </p>
                          </div>
                          {order.assignedShipper && (
                            <div className="flex items-center gap-1 mt-2">
                              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <p className="text-xs text-blue-600 font-medium">
                                ✓ Đã gán shipper
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-2 ml-4">
                          {!order.assignedShipper ? (
                            <button
                              onClick={() => {
                                setSelectedOrder(order)
                                setShowAssignModal(true)
                              }}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                              disabled={availableShippers.length === 0}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              Gán shipper
                            </button>
                          ) : (
                            <div className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 text-sm rounded-lg font-semibold border border-green-200 shadow-sm">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>Đã gán</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Shipper Modal - Modern Design */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Thêm Shipper Mới
              </h2>
            </div>

            {/* Form */}
            <form onSubmit={handleAddShipper} className="p-5">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tên shipper
                  </label>
                  <input
                    type="text"
                    value={newShipper.name}
                    onChange={(e) => setNewShipper({...newShipper, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    placeholder="Nhập tên shipper"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    value={newShipper.phone}
                    onChange={(e) => setNewShipper({...newShipper, phone: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    placeholder="Nhập số điện thoại"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email đăng nhập
                  </label>
                  <input
                    type="email"
                    value={newShipper.email}
                    onChange={(e) => setNewShipper({...newShipper, email: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    placeholder="Nhập email để đăng nhập"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Mật khẩu
                  </label>
                  <input
                    type="password"
                    value={newShipper.password}
                    onChange={(e) => setNewShipper({...newShipper, password: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false)
                    setNewShipper({ name: '', phone: '', email: '', password: '' })
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors duration-200 font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Đang thêm...
                    </div>
                  ) : (
                    'Thêm Shipper'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Order Modal - Modern Design */}
      {showAssignModal && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                Gán đơn hàng
              </h2>
            </div>

            {/* Content */}
            <div className="p-5">
              {/* Order Info */}
              <div className="mb-5 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <p className="font-bold text-gray-900">#{selectedOrder._id.slice(-6)}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  <span className="font-semibold">{formatCurrency(selectedOrder.amount)}</span>
                </div>
                <div className="flex items-start gap-1 text-xs text-gray-500">
                  <svg className="w-3 h-3 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="leading-relaxed">{selectedOrder.address?.street}</span>
                </div>
              </div>

              {/* Shipper Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Chọn shipper rảnh
                </label>
                {availableShippers.length === 0 ? (
                  <div className="text-center py-6 px-4 bg-gray-50 rounded-xl">
                    <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    <p className="text-sm text-gray-600 font-medium">Không có shipper nào rảnh</p>
                    <p className="text-xs text-gray-500 mt-1">Tất cả shipper đang bận giao hàng</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {availableShippers.map((shipper) => (
                      <button
                        key={shipper._id}
                        onClick={() => handleAssignOrder(shipper._id, selectedOrder._id)}
                        className="w-full text-left p-3 border border-gray-200 rounded-xl hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-sm">
                              {shipper.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900 group-hover:text-blue-900 transition-colors">
                              {shipper.name}
                            </p>
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              {shipper.phone}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-gray-500">
                              {shipper.totalDeliveries} đơn
                            </div>
                            <div className="text-xs font-medium text-green-600">
                              {shipper.successRate}% thành công
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className="flex justify-end pt-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    setShowAssignModal(false)
                    setSelectedOrder(null)
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors duration-200 font-medium"
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  )
}

export default ShipperManagement
