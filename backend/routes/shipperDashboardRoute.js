import React, { useState, useEffect, useCallback } from 'react'

const ShipperManagement = ({ token }) => {
  const [shippers, setShippers] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [newShipper, setNewShipper] = useState({
    name: '',
    phone: ''
  })

  // Toast notification function (since we don't have react-toastify)
  const showToast = useCallback((message, type = 'info') => {
    const toast = document.createElement('div')
    toast.className = `fixed top-4 right-4 p-4 rounded-lg text-white z-50 ${
      type === 'success' ? 'bg-green-500' : 
      type === 'error' ? 'bg-red-500' : 'bg-blue-500'
    }`
    toast.textContent = message
    document.body.appendChild(toast)
    
    setTimeout(() => {
      document.body.removeChild(toast)
    }, 3000)
  }, [])

  // Lấy danh sách shipper
  const fetchShippers = useCallback(async () => {
    if (!token) return
    
    try {
      setLoading(true)
      const response = await fetch('http://localhost:4000/api/shippers/list', {
        headers: {
          'token': token
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      if (data.success) {
        setShippers(Array.isArray(data.shippers) ? data.shippers : [])
      } else {
        showToast(data.message || 'Không thể tải danh sách shipper', 'error')
      }
    } catch (error) {
      console.error('Error fetching shippers:', error)
      showToast('Lỗi khi tải danh sách shipper', 'error')
    } finally {
      setLoading(false)
    }
  }, [token, showToast])

  // Lấy danh sách đơn hàng
  const fetchOrders = useCallback(async () => {
    if (!token) return
    
    try {
      const response = await fetch('http://localhost:4000/api/order/list', {
        headers: {
          'token': token
        }
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      if (data.success) {
        setOrders(Array.isArray(data.orders) ? data.orders : [])
      } else {
        showToast(data.message || 'Không thể tải danh sách đơn hàng', 'error')
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      showToast('Lỗi khi tải danh sách đơn hàng', 'error')
    }
  }, [token, showToast])

  // Thêm shipper mới
  const addShipper = async () => {
    // Validation
    if (!newShipper.name.trim()) {
      showToast('Vui lòng nhập tên shipper', 'error')
      return
    }
    
    if (!newShipper.phone.trim()) {
      showToast('Vui lòng nhập số điện thoại', 'error')
      return
    }
    
    // Simple phone validation
    const phoneRegex = /^[0-9+\-\s()]{10,}$/
    if (!phoneRegex.test(newShipper.phone.trim())) {
      showToast('Số điện thoại không hợp lệ', 'error')
      return
    }
    
    try {
      setLoading(true)
      const response = await fetch('http://localhost:4000/api/shippers/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        },
        body: JSON.stringify({
          name: newShipper.name.trim(),
          phone: newShipper.phone.trim()
        })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      if (data.success) {
        showToast('Thêm shipper thành công!', 'success')
        setNewShipper({ name: '', phone: '' })
        fetchShippers()
      } else {
        showToast(data.message || 'Không thể thêm shipper', 'error')
      }
    } catch (error) {
      console.error('Error adding shipper:', error)
      showToast('Lỗi khi thêm shipper', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Gán đơn hàng cho shipper
  const assignOrder = async (orderId, shipperId) => {
    if (!orderId || !shipperId) {
      showToast('Thông tin không hợp lệ', 'error')
      return
    }
    
    try {
      setLoading(true)
      const response = await fetch('http://localhost:4000/api/shippers/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'token': token
        },
        body: JSON.stringify({ orderId, shipperId })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      if (data.success) {
        showToast('Gán đơn hàng thành công!', 'success')
        fetchShippers()
        fetchOrders()
      } else {
        showToast(data.message || 'Không thể gán đơn hàng', 'error')
      }
    } catch (error) {
      console.error('Error assigning order:', error)
      showToast('Lỗi khi gán đơn hàng', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchShippers()
      fetchOrders()
    }
  }, [token, fetchShippers, fetchOrders])

  // Get unassigned orders
  const unassignedOrders = orders.filter(order => 
    !order.assignedShipper && order.status === 'Order Placed'
  )

  // Get available shippers
  const availableShippers = shippers.filter(shipper => 
    shipper.status === 'rảnh'
  )

  if (!token) {
    return (
      <div className="p-6">
        <div className="text-center text-gray-500">
          Vui lòng đăng nhập để sử dụng chức năng này
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Quản Lý Shipper</h1>
      
      {/* Loading indicator */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-600">Đang xử lý...</p>
          </div>
        </div>
      )}
      
      {/* Form thêm shipper mới */}
      <div className="bg-white p-6 rounded-lg shadow-lg mb-8 border border-gray-200">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">Thêm Shipper Mới</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <input
              type="text"
              placeholder="Tên shipper"
              value={newShipper.name}
              onChange={(e) => setNewShipper({...newShipper, name: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
          </div>
          <div>
            <input
              type="tel"
              placeholder="Số điện thoại"
              value={newShipper.phone}
              onChange={(e) => setNewShipper({...newShipper, phone: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
          </div>
          <button
            onClick={addShipper}
            disabled={loading}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Đang thêm...' : 'Thêm Shipper'}
          </button>
        </div>
      </div>

      {/* Danh sách shipper */}
      <div className="bg-white p-6 rounded-lg shadow-lg mb-8 border border-gray-200">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">
          Danh Sách Shipper ({shippers.length})
        </h2>
        {shippers.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            Chưa có shipper nào
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-200 p-3 text-left font-medium text-gray-700">Tên</th>
                  <th className="border border-gray-200 p-3 text-left font-medium text-gray-700">Số Điện Thoại</th>
                  <th className="border border-gray-200 p-3 text-left font-medium text-gray-700">Trạng Thái</th>
                  <th className="border border-gray-200 p-3 text-left font-medium text-gray-700">Đơn Đã Giao</th>
                </tr>
              </thead>
              <tbody>
                {shippers.map((shipper, index) => (
                  <tr key={shipper._id || index} className="hover:bg-gray-50">
                    <td className="border border-gray-200 p-3">{shipper.name || 'N/A'}</td>
                    <td className="border border-gray-200 p-3">{shipper.phone || 'N/A'}</td>
                    <td className="border border-gray-200 p-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        shipper.status === 'rảnh' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {shipper.status || 'Không xác định'}
                      </span>
                    </td>
                    <td className="border border-gray-200 p-3">
                      {shipper.deliveredOrders?.length || 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Danh sách đơn hàng chưa gán */}
      <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">
          Đơn Hàng Chưa Gán Shipper ({unassignedOrders.length})
        </h2>
        {unassignedOrders.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            Không có đơn hàng nào cần gán shipper
          </div>
        ) : availableShippers.length === 0 ? (
          <div className="text-center text-yellow-600 py-8">
            Không có shipper nào đang rảnh để gán đơn hàng
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-200 p-3 text-left font-medium text-gray-700">Mã Đơn</th>
                  <th className="border border-gray-200 p-3 text-left font-medium text-gray-700">Khách Hàng</th>
                  <th className="border border-gray-200 p-3 text-left font-medium text-gray-700">Địa Chỉ</th>
                  <th className="border border-gray-200 p-3 text-left font-medium text-gray-700">Tổng Tiền</th>
                  <th className="border border-gray-200 p-3 text-left font-medium text-gray-700">Gán Shipper</th>
                </tr>
              </thead>
              <tbody>
                {unassignedOrders.map((order, index) => (
                  <tr key={order._id || index} className="hover:bg-gray-50">
                    <td className="border border-gray-200 p-3 font-mono text-sm">
                      {order._id ? order._id.slice(-8) : 'N/A'}
                    </td>
                    <td className="border border-gray-200 p-3">
                      {order.address ? 
                        `${order.address.firstName || ''} ${order.address.lastName || ''}`.trim() || 'N/A'
                        : 'N/A'
                      }
                    </td>
                    <td className="border border-gray-200 p-3">
                      {order.address ? 
                        `${order.address.street || ''}, ${order.address.city || ''}`.replace(/^,\s*/, '').replace(/,\s*$/, '') || 'N/A'
                        : 'N/A'
                      }
                    </td>
                    <td className="border border-gray-200 p-3 font-medium">
                      {order.amount ? 
                        `${order.amount.toLocaleString('vi-VN')} VND` 
                        : 'N/A'
                      }
                    </td>
                    <td className="border border-gray-200 p-3">
                      <select
                        onChange={(e) => {
                          if (e.target.value && order._id) {
                            assignOrder(order._id, e.target.value)
                            e.target.value = '' // Reset select after assignment
                          }
                        }}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        defaultValue=""
                        disabled={loading}
                      >
                        <option value="">Chọn shipper</option>
                        {availableShippers.map(shipper => (
                          <option key={shipper._id} value={shipper._id}>
                            {shipper.name} - {shipper.phone}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default ShipperManagement