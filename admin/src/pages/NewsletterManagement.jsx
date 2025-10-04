import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { backendUrl } from '../config/config'

const NewsletterManagement = ({ token }) => {
  const [subscribers, setSubscribers] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedSubscribers, setSelectedSubscribers] = useState([])
  const [bulkAction, setBulkAction] = useState('')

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

  // Fetch subscribers
  const fetchSubscribers = useCallback(async () => {
    if (!token) return
    try {
      setLoading(true)
      const response = await axios.get(`${backendUrl}/api/newsletter/admin/subscribers`, {
        headers: { token },
        params: {
          page: currentPage,
          limit: 20,
          status: statusFilter
        }
      })
      
      if (response.data.success) {
        setSubscribers(response.data.subscribers)
        setTotalPages(response.data.pagination.totalPages)
      } else {
        showToast(response.data.message, 'error')
      }
    } catch (error) {
      console.error('Error fetching subscribers:', error)
      showToast('Lỗi khi tải danh sách subscribers', 'error')
    } finally {
      setLoading(false)
    }
  }, [token, currentPage, statusFilter, showToast])

  // Fetch statistics
  const fetchStats = useCallback(async () => {
    if (!token) return
    try {
      const response = await axios.get(`${backendUrl}/api/newsletter/admin/stats`, {
        headers: { token }
      })
      
      if (response.data.success) {
        setStats(response.data.stats)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }, [token])

  // Bulk operations
  const handleBulkAction = async () => {
    if (!bulkAction || selectedSubscribers.length === 0) {
      showToast('Vui lòng chọn action và ít nhất 1 subscriber', 'warning')
      return
    }

    const selectedEmails = selectedSubscribers.map(id => {
      const subscriber = subscribers.find(s => s._id === id)
      return subscriber?.email
    }).filter(Boolean)

    if (selectedEmails.length === 0) {
      showToast('Không tìm thấy email hợp lệ', 'error')
      return
    }

    const confirmMessage = `Bạn có chắc muốn ${bulkAction} cho ${selectedEmails.length} subscriber?`
    if (!confirm(confirmMessage)) return

    try {
      setLoading(true)
      const response = await axios.post(`${backendUrl}/api/newsletter/admin/bulk`, {
        operation: bulkAction,
        emails: selectedEmails,
        reason: 'admin_action'
      }, {
        headers: { token }
      })
      
      if (response.data.success) {
        showToast(response.data.message, 'success')
        setSelectedSubscribers([])
        setBulkAction('')
        fetchSubscribers()
        fetchStats()
      } else {
        showToast(response.data.message, 'error')
      }
    } catch (error) {
      console.error('Error in bulk action:', error)
      showToast('Lỗi khi thực hiện bulk action', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Handle select all
  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedSubscribers(subscribers.map(s => s._id))
    } else {
      setSelectedSubscribers([])
    }
  }

  // Handle individual select
  const handleSelect = (id, checked) => {
    if (checked) {
      setSelectedSubscribers([...selectedSubscribers, id])
    } else {
      setSelectedSubscribers(selectedSubscribers.filter(sid => sid !== id))
    }
  }

  useEffect(() => {
    if (token) {
      fetchSubscribers()
      fetchStats()
    }
  }, [token, fetchSubscribers, fetchStats])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusBadge = (isActive) => {
    return isActive ? (
      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
        Hoạt động
      </span>
    ) : (
      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
        Đã hủy
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg shadow border border-blue-200 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-blue-700">Tổng Subscribers</p>
                <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg shadow border border-green-200 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-green-700">Đang hoạt động</p>
                <p className="text-2xl font-bold text-green-900">{stats.active}</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg shadow border border-red-200 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-red-700">Đã hủy</p>
                <p className="text-2xl font-bold text-red-900">{stats.inactive}</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg shadow border border-purple-200 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-purple-700">Tỷ lệ chuyển đổi</p>
                <p className="text-2xl font-bold text-purple-900">{stats.conversionRate}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters and Bulk Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 min-w-[160px]"
              >
                <option value="all">Tất cả</option>
                <option value="active">Hoạt động</option>
                <option value="inactive">Đã hủy</option>
              </select>
            </div>

            {selectedSubscribers.length > 0 && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto">
                <span className="text-sm text-gray-600 whitespace-nowrap">
                  Đã chọn {selectedSubscribers.length} subscriber(s)
                </span>
                <div className="flex gap-3 w-full sm:w-auto">
                  <select
                    value={bulkAction}
                    onChange={(e) => setBulkAction(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 flex-1 sm:flex-none"
                  >
                    <option value="">Chọn hành động</option>
                    <option value="unsubscribe">Hủy đăng ký</option>
                    <option value="resubscribe">Kích hoạt lại</option>
                    <option value="delete">Xóa</option>
                  </select>
                  <button
                    onClick={handleBulkAction}
                    disabled={!bulkAction}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg whitespace-nowrap"
                  >
                    Thực hiện
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Subscribers Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Đang tải...</p>
            </div>
          ) : subscribers.length === 0 ? (
            <div className="text-center py-8">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m13-8l-2 2m0 0l-2-2m2 2v2.5" />
              </svg>
              <p className="mt-4 text-gray-600">Chưa có subscriber nào</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedSubscribers.length === subscribers.length}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[200px]">
                    Email
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[100px]">
                    Trạng thái
                  </th>
                  <th className="hidden sm:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[140px]">
                    Ngày đăng ký
                  </th>
                  <th className="hidden md:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[100px]">
                    Nguồn
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[150px]">
                    Tùy chọn
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {subscribers.map((subscriber) => (
                  <tr key={subscriber._id} className="hover:bg-gray-50">
                    <td className="px-4 sm:px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedSubscribers.includes(subscriber._id)}
                        onChange={(e) => handleSelect(subscriber._id, e.target.checked)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 break-all sm:break-normal">
                        {subscriber.email}
                      </div>
                      {/* Hiển thị ngày đăng ký trên mobile */}
                      <div className="sm:hidden text-xs text-gray-500 mt-1">
                        {formatDate(subscriber.subscribedAt)}
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      {getStatusBadge(subscriber.isActive)}
                    </td>
                    <td className="hidden sm:table-cell px-4 sm:px-6 py-4 text-sm text-gray-500">
                      {formatDate(subscriber.subscribedAt)}
                    </td>
                    <td className="hidden md:table-cell px-4 sm:px-6 py-4 text-sm text-gray-500">
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                        {subscriber.source}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {subscriber.preferences?.promotions && (
                          <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                            Khuyến mãi
                          </span>
                        )}
                        {subscriber.preferences?.newProducts && (
                          <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                            Sản phẩm mới
                          </span>
                        )}
                        {subscriber.preferences?.weeklyNews && (
                          <span className="inline-block bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                            Tin tức
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 sm:px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-sm text-gray-700">
              Trang {currentPage} / {totalPages}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded disabled:bg-gray-100 disabled:text-gray-400 hover:bg-gray-50"
              >
                Trước
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 rounded disabled:bg-gray-100 disabled:text-gray-400 hover:bg-gray-50"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  )
}

export default NewsletterManagement
