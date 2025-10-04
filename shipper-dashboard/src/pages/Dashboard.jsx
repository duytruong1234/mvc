import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const Dashboard = ({ token, shipperData, setShipperData }) => {
  const [stats, setStats] = useState({
    totalDeliveries: 0,
    todayDeliveries: 0,
    pendingOrders: 0,
    earnings: 0
  })
  const [currentOrder, setCurrentOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  const backendUrl = 'http://localhost:4000'

  // Fetch shipper data and stats
  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/shipper/dashboard`, {
        headers: { token }
      })
      
      if (response.data.success) {
        setStats(response.data.stats)
        setCurrentOrder(response.data.currentOrder)
        if (response.data.shipperData) {
          setShipperData(response.data.shipperData)
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      toast.error('Không thể tải dữ liệu dashboard')
    } finally {
      setLoading(false)
    }
  }

  // Update order status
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
        fetchDashboardData() // Refresh data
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
      fetchDashboardData()
    }
  }, [token])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount)
  }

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
        {/* Welcome Header - Modern Glassmorphism */}
        <div className="relative overflow-hidden bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 rounded-3xl p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black bg-opacity-10"></div>
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white bg-opacity-10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white bg-opacity-5 rounded-full blur-2xl"></div>
          <div className="relative">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-1">
                  Chào mừng, {shipperData?.name}!
                </h1>
                <p className="text-emerald-100 text-lg">
                  🚀 {new Date().toLocaleDateString('vi-VN', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>

      {/* Stats Cards - Modern Design */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="group relative bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-white/20 transition-all duration-300 hover:scale-105 hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-green-400/10 to-emerald-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative flex items-center">
            <div className="p-3 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-5">
              <p className="text-sm font-semibold text-gray-600 mb-1">Đã giao</p>
              <p className="text-3xl font-bold text-gray-900 group-hover:text-green-600 transition-colors duration-300">{stats.totalDeliveries}</p>
              <p className="text-xs text-gray-500 mt-1">Tổng số đơn</p>
            </div>
          </div>
        </div>

        <div className="group relative bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-white/20 transition-all duration-300 hover:scale-105 hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 to-cyan-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative flex items-center">
            <div className="p-3 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-5">
              <p className="text-sm font-semibold text-gray-600 mb-1">Hôm nay</p>
              <p className="text-3xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">{stats.todayDeliveries}</p>
              <p className="text-xs text-gray-500 mt-1">Đơn hàng hôm nay</p>
            </div>
          </div>
        </div>

        <div className="group relative bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-white/20 transition-all duration-300 hover:scale-105 hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 to-orange-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative flex items-center">
            <div className="p-3 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-5">
              <p className="text-sm font-semibold text-gray-600 mb-1">Đang chờ</p>
              <p className="text-3xl font-bold text-gray-900 group-hover:text-yellow-600 transition-colors duration-300">{stats.pendingOrders}</p>
              <p className="text-xs text-gray-500 mt-1">Đơn hàng pending</p>
            </div>
          </div>
        </div>

        <div className="group relative bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-white/20 transition-all duration-300 hover:scale-105 hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-400/10 to-pink-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative flex items-center">
            <div className="p-3 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <div className="ml-5">
              <p className="text-sm font-semibold text-gray-600 mb-1">Thu nhập</p>
              <p className="text-3xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors duration-300">{formatCurrency(stats.earnings)}</p>
              <p className="text-xs text-gray-500 mt-1">Tổng thu nhập</p>
            </div>
          </div>
        </div>
      </div>

        {/* Current Order - Modern Design */}
        {currentOrder ? (
          <div className="relative bg-white/80 backdrop-blur-lg rounded-3xl shadow-xl p-8 border border-white/20 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-indigo-50/50"></div>
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-br from-blue-400/20 to-indigo-500/20 rounded-full blur-2xl"></div>
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Đơn hàng hiện tại</h2>
              </div>

              <div className="bg-gradient-to-r from-gray-50 to-blue-50/50 rounded-2xl p-6 border border-gray-100/50">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        Đơn hàng #{currentOrder._id?.slice(-6)}
                      </h3>
                      <p className="text-2xl font-bold text-green-600">{formatCurrency(currentOrder.amount)}</p>
                    </div>
                  </div>
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold shadow-lg ${
                    currentOrder.status === 'Đang giao' 
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' 
                      : 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white'
                  }`}>
                    {currentOrder.status}
                  </span>
                </div>

                <div className="bg-white/60 rounded-xl p-4 mb-6 border border-gray-100/50">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Địa chỉ giao hàng
                  </h4>
                  <div className="space-y-1 text-gray-700">
                    <p className="font-medium">{currentOrder.address?.firstName} {currentOrder.address?.lastName}</p>
                    <p className="text-sm">{currentOrder.address?.street}, {currentOrder.address?.city}</p>
                    <p className="text-sm text-gray-600">📞 {currentOrder.address?.phone}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  {currentOrder.status === 'Được gán' && (
                    <button
                      onClick={() => updateOrderStatus(currentOrder._id, 'Đang giao')}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                    >
                      🚀 Bắt đầu giao hàng
                    </button>
                  )}
                  {currentOrder.status === 'Đang giao' && (
                    <button
                      onClick={() => updateOrderStatus(currentOrder._id, 'Đã giao')}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                    >
                      ✅ Hoàn thành
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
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
                Hiện tại bạn chưa có đơn hàng nào để giao. Hãy nghỉ ngơi và chuẩn bị cho những đơn hàng tiếp theo! 🌟
              </p>
              <div className="mt-6 flex justify-center">
                <div className="px-4 py-2 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full">
                  <span className="text-sm font-medium text-blue-700">💤 Đang chờ đơn hàng mới...</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard