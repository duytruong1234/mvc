import React, { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

const ShipperDashboard = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [shipperInfo, setShipperInfo] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('shipperToken')
    const info = localStorage.getItem('shipperInfo')
    
    if (!token || !info) {
      toast.error('Vui lòng đăng nhập')
      navigate('/shipper-login')
      return
    }
    
    setShipperInfo(JSON.parse(info))
    fetchAssignedOrders()
  }, [navigate])

  const fetchAssignedOrders = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('shipperToken')
      
      const response = await fetch('http://localhost:4000/api/shippers/orders', {
        headers: {
          'token': token
        }
      })
      
      if (!response.ok) {
        throw new Error('Failed to fetch orders')
      }
      
      const data = await response.json()
      if (data.success) {
        setOrders(data.orders || [])
      } else {
        toast.error(data.message || 'Không thể tải danh sách đơn hàng')
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      toast.error('Lỗi khi tải danh sách đơn hàng')
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId, status, location = null) => {
    try {
      setLoading(true)
      const token = localStorage.getItem('shipperToken')
      
      const body = { orderId, status }
      if (location) {
        body.location = location
      }
      
      const response = await fetch('http://localhost:4000/api/orders/update-status-by-shipper', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        },
        body: JSON.stringify(body)
      })
      
      const data = await response.json()
      if (response.ok && data.success) {
        toast.success('Cập nhật trạng thái thành công!')
        fetchAssignedOrders()
      } else {
        toast.error(data.message || 'Không thể cập nhật trạng thái')
      }
    } catch (error) {
      console.error('Error updating status:', error)
      toast.error('Lỗi khi cập nhật trạng thái')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Đang chuẩn bị':
        return 'bg-yellow-100 text-yellow-800'
      case 'Đang giao':
        return 'bg-blue-100 text-blue-800'
      case 'Đã giao':
        return 'bg-green-100 text-green-800'
      case 'Đã hủy':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('shipperToken')
    localStorage.removeItem('shipperInfo')
    toast.success('Đăng xuất thành công')
    navigate('/shipper-login')
  }

  if (loading && !orders.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard Shipper</h1>
              {shipperInfo && (
                <p className="text-gray-600">Xin chào, {shipperInfo.name}</p>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm font-medium">T</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Tổng đơn hàng
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {orders.length}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm font-medium">C</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Đang chuẩn bị
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {orders.filter(order => order.status === 'Đang chuẩn bị').length}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm font-medium">G</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Đang giao
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {orders.filter(order => order.status === 'Đang giao').length}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm font-medium">H</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Đã hoàn thành
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {orders.filter(order => order.status === 'Đã giao').length}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Đơn hàng được giao ({orders.length})
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Danh sách các đơn hàng được phân công
            </p>
          </div>
          
          {orders.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">Chưa có đơn hàng nào được phân công</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {orders.map((order) => (
                <li key={order._id} className="px-4 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          Đơn hàng #{order._id.slice(-6)}
                        </p>
                        <p className="text-sm text-gray-500">
                          {order.address?.fullName} - {order.address?.phone}
                        </p>
                        <p className="text-sm text-gray-500">
                          {order.address?.street}, {order.address?.city}
                        </p>
                        <p className="text-sm text-gray-600 font-medium">
                          Tổng tiền: {order.amount?.toLocaleString()}₫
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                      
                      <div className="flex space-x-2">
                        {order.status === 'Đang chuẩn bị' && (
                          <button
                            onClick={() => updateOrderStatus(order._id, 'Đang giao')}
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm font-medium disabled:opacity-50"
                          >
                            Bắt đầu giao
                          </button>
                        )}
                        
                        {order.status === 'Đang giao' && (
                          <button
                            onClick={() => updateOrderStatus(order._id, 'Đã giao')}
                            disabled={loading}
                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm font-medium disabled:opacity-50"
                          >
                            Hoàn thành
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default ShipperDashboard