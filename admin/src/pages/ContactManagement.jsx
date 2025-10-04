import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { backendUrl } from '../config/config'

const ContactManagement = ({ token }) => {
  const [messages, setMessages] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [selectedMessages, setSelectedMessages] = useState([])
  const [bulkAction, setBulkAction] = useState('')
  const [showResponseModal, setShowResponseModal] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState(null)
  const [adminResponse, setAdminResponse] = useState('')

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

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    if (!token) return
    try {
      setLoading(true)
      const response = await axios.get(`${backendUrl}/api/contact/messages`, {
        headers: { token },
        params: {
          page: currentPage,
          limit: 20,
          status: statusFilter,
          subject: subjectFilter
        }
      })

      if (response.data.success) {
        setMessages(response.data.messages)
        setTotalPages(response.data.pagination.totalPages)
      } else {
        showToast('Không thể tải danh sách tin nhắn', 'error')
      }
    } catch (error) {
      console.error('Fetch messages error:', error)
      showToast('Lỗi khi tải danh sách tin nhắn', 'error')
    } finally {
      setLoading(false)
    }
  }, [token, currentPage, statusFilter, subjectFilter, showToast])

  // Fetch stats
  const fetchStats = useCallback(async () => {
    if (!token) return
    try {
      const response = await axios.get(`${backendUrl}/api/contact/stats`, {
        headers: { token }
      })

      if (response.data.success) {
        setStats(response.data.stats)
      }
    } catch (error) {
      console.error('Fetch stats error:', error)
    }
  }, [token])

  // Update message status
  const updateMessageStatus = async (messageId, newStatus, response = '', assignedTo = '') => {
    try {
      const responseData = await axios.post(`${backendUrl}/api/contact/update-status`, {
        id: messageId,
        status: newStatus,
        adminResponse: response,
        assignedTo: assignedTo
      }, {
        headers: { token }
      })

      if (responseData.data.success) {
        showToast('Cập nhật trạng thái thành công', 'success')
        fetchMessages()
        fetchStats()
        return true
      } else {
        showToast('Không thể cập nhật trạng thái', 'error')
        return false
      }
    } catch (error) {
      console.error('Update status error:', error)
      showToast('Lỗi khi cập nhật trạng thái', 'error')
      return false
    }
  }

  // Delete message
  const deleteMessage = async (messageId) => {
    if (!confirm('Bạn có chắc muốn xóa tin nhắn này?')) return

    try {
      const response = await axios.post(`${backendUrl}/api/contact/delete`, {
        id: messageId
      }, {
        headers: { token }
      })

      if (response.data.success) {
        showToast('Xóa tin nhắn thành công', 'success')
        fetchMessages()
        fetchStats()
      } else {
        showToast('Không thể xóa tin nhắn', 'error')
      }
    } catch (error) {
      console.error('Delete message error:', error)
      showToast('Lỗi khi xóa tin nhắn', 'error')
    }
  }

  // Bulk update
  const handleBulkUpdate = async () => {
    if (!bulkAction || selectedMessages.length === 0) {
      showToast('Vui lòng chọn hành động và tin nhắn', 'warning')
      return
    }

    try {
      const response = await axios.post(`${backendUrl}/api/contact/bulk-update`, {
        ids: selectedMessages,
        status: bulkAction
      }, {
        headers: { token }
      })

      if (response.data.success) {
        showToast(`Cập nhật ${response.data.modifiedCount} tin nhắn thành công`, 'success')
        setSelectedMessages([])
        setBulkAction('')
        fetchMessages()
        fetchStats()
      } else {
        showToast('Không thể cập nhật hàng loạt', 'error')
      }
    } catch (error) {
      console.error('Bulk update error:', error)
      showToast('Lỗi khi cập nhật hàng loạt', 'error')
    }
  }

  // Handle response modal
  const openResponseModal = (message) => {
    setSelectedMessage(message)
    setAdminResponse(message.adminResponse || '')
    setShowResponseModal(true)
  }

  const closeResponseModal = () => {
    setShowResponseModal(false)
    setSelectedMessage(null)
    setAdminResponse('')
  }

  const submitResponse = async () => {
    if (!selectedMessage || !adminResponse.trim()) {
      showToast('Vui lòng nhập phản hồi', 'warning')
      return
    }

    const success = await updateMessageStatus(selectedMessage._id, 'resolved', adminResponse.trim(), 'Admin')
    if (success) {
      closeResponseModal()
    }
  }

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('vi-VN')
  }

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'in_progress': return 'bg-blue-100 text-blue-800'
      case 'resolved': return 'bg-green-100 text-green-800'
      case 'closed': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'urgent': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Get subject display
  const getSubjectDisplay = (subject) => {
    const subjects = {
      'general': 'Thông tin chung',
      'support': 'Hỗ trợ kỹ thuật',
      'sales': 'Hỏi về sản phẩm',
      'partnership': 'Hợp tác kinh doanh',
      'other': 'Khác'
    }
    return subjects[subject] || subject
  }

  useEffect(() => {
    fetchMessages()
  }, [fetchMessages])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Quản Lý Tin Nhắn Liên Hệ</h1>
        <p className="text-gray-600">Xem và quản lý các tin nhắn liên hệ từ khách hàng</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-600">Tổng tin nhắn</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-gray-600">Chờ xử lý</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
            <div className="text-sm text-gray-600">Đang xử lý</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
            <div className="text-sm text-gray-600">Đã giải quyết</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="text-2xl font-bold text-gray-600">{stats.closed}</div>
            <div className="text-sm text-gray-600">Đã đóng</div>
          </div>
        </div>
      )}

      {/* Filters and Bulk Actions */}
      <div className="bg-white p-4 rounded-lg shadow mb-6 border">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="pending">Chờ xử lý</option>
              <option value="in_progress">Đang xử lý</option>
              <option value="resolved">Đã giải quyết</option>
              <option value="closed">Đã đóng</option>
            </select>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Tất cả chủ đề</option>
              <option value="general">Thông tin chung</option>
              <option value="support">Hỗ trợ kỹ thuật</option>
              <option value="sales">Hỏi về sản phẩm</option>
              <option value="partnership">Hợp tác kinh doanh</option>
              <option value="other">Khác</option>
            </select>
          </div>

          {selectedMessages.length > 0 && (
            <div className="flex gap-2">
              <select
                value={bulkAction}
                onChange={(e) => setBulkAction(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Chọn hành động</option>
                <option value="pending">Đánh dấu chờ xử lý</option>
                <option value="in_progress">Đánh dấu đang xử lý</option>
                <option value="resolved">Đánh dấu đã giải quyết</option>
                <option value="closed">Đánh dấu đã đóng</option>
              </select>
              <button
                onClick={handleBulkUpdate}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Áp dụng ({selectedMessages.length})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Messages Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden border">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Đang tải...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedMessages(messages.map(m => m._id))
                        } else {
                          setSelectedMessages([])
                        }
                      }}
                      checked={selectedMessages.length === messages.length && messages.length > 0}
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Người gửi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Chủ đề</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nội dung</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ưu tiên</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thời gian</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {messages.map((message) => (
                  <tr key={message._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedMessages.includes(message._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedMessages([...selectedMessages, message._id])
                          } else {
                            setSelectedMessages(selectedMessages.filter(id => id !== message._id))
                          }
                        }}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{message.name}</div>
                        <div className="text-sm text-gray-500">{message.email}</div>
                        {message.phone && <div className="text-sm text-gray-500">{message.phone}</div>}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{getSubjectDisplay(message.subject)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">{message.message}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(message.status)}`}>
                        {message.status === 'pending' ? 'Chờ xử lý' :
                         message.status === 'in_progress' ? 'Đang xử lý' :
                         message.status === 'resolved' ? 'Đã giải quyết' : 'Đã đóng'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getPriorityColor(message.priority)}`}>
                        {message.priority === 'low' ? 'Thấp' :
                         message.priority === 'medium' ? 'Trung bình' :
                         message.priority === 'high' ? 'Cao' : 'Khẩn cấp'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(message.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openResponseModal(message)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Phản hồi
                        </button>
                        <select
                          value={message.status}
                          onChange={(e) => updateMessageStatus(message._id, e.target.value)}
                          className="text-xs border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="pending">Chờ xử lý</option>
                          <option value="in_progress">Đang xử lý</option>
                          <option value="resolved">Đã giải quyết</option>
                          <option value="closed">Đã đóng</option>
                        </select>
                        <button
                          onClick={() => deleteMessage(message._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Trang {currentPage} / {totalPages}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Trước
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Sau
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Response Modal */}
      {showResponseModal && selectedMessage && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Phản hồi tin nhắn</h3>

              <div className="mb-4">
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <div className="font-medium text-gray-900">{selectedMessage.name}</div>
                  <div className="text-sm text-gray-600">{selectedMessage.email}</div>
                  <div className="text-sm text-gray-600 mt-2">{selectedMessage.message}</div>
                </div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phản hồi của bạn
                </label>
                <textarea
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập phản hồi..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={submitResponse}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  Gửi phản hồi
                </button>
                <button
                  onClick={closeResponseModal}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ContactManagement