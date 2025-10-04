import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { backendUrl } from '../config/config'
import { toast } from 'react-toastify'

const ReviewManagement = ({ token }) => {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedReview, setSelectedReview] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true)
      const response = await axios.post(
        `${backendUrl}/api/review/admin/all`,
        {
          page: currentPage,
          limit: 20,
          status: statusFilter
        },
        { headers: { token } }
      )

      if (response.data.success) {
        setReviews(response.data.reviews)
        setTotalPages(response.data.pagination.totalPages)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error('Error fetching reviews:', error)
      toast.error('Error fetching reviews')
    } finally {
      setLoading(false)
    }
  }, [currentPage, statusFilter, token])

  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  const updateReviewStatus = async (reviewId, newStatus) => {
    try {
      const response = await axios.post(
        `${backendUrl}/api/review/admin/status`,
        {
          reviewId,
          status: newStatus
        },
        { headers: { token } }
      )

      if (response.data.success) {
        toast.success(`Review ${newStatus} successfully`)
        fetchReviews()
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error('Error updating review status:', error)
      toast.error('Error updating review status')
    }
  }

  const openReviewModal = (review) => {
    if (!review || !review._id) {
      toast.error('Invalid review data')
      return
    }
    setSelectedReview(review)
    setShowModal(true)
  }

  const closeReviewModal = () => {
    setSelectedReview(null)
    setShowModal(false)
  }

  const renderStars = (rating) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map(star => (
          <span
            key={star}
            className={`text-lg ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
          >
            ★
          </span>
        ))}
      </div>
    )
  }

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'approved':
        return 'Đã duyệt'
      case 'rejected':
        return 'Đã từ chối'
      case 'pending':
        return 'Chờ duyệt'
      default:
        return status
    }
  }

  return (
    <div className="p-4 max-w-7xl mx-auto">
     

      {/* Status Filter */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Lọc theo trạng thái:</label>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value)
            setCurrentPage(1)
          }}
          className="border border-gray-300 rounded-md px-3 py-2"
        >
          <option value="all">Tất cả đánh giá</option>
          <option value="pending">Chờ duyệt</option>
          <option value="approved">Đã duyệt</option>
          <option value="rejected">Đã từ chối</option>
        </select>
      </div>

      {/* Reviews Table */}
      {loading ? (
        <div className="text-center py-8">Đang tải đánh giá...</div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-8 text-gray-500">Không tìm thấy đánh giá nào</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Người dùng
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sản phẩm
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Đánh giá
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bình luận
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ngày
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reviews && reviews.length > 0 ? reviews.map((review) => {
                if (!review || !review._id) return null;
                
                return (
                <tr key={review._id} onClick={() => openReviewModal(review)} className="cursor-pointer hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-xs font-medium text-gray-900">
                      {review.userId?.name || 'Người dùng không xác định'}
                    </div>
                    <div className="text-xs text-gray-500">
                      {review.userId?.email || 'Không có email'}
                    </div>
                    {review.verifiedPurchase && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Đã xác minh
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-8 w-8">
                        <img
                          className="h-8 w-8 rounded-full object-cover"
                          src={review.productId?.image?.[0] || '/placeholder-image.svg'}
                          alt={review.productId?.name || 'Product'}
                          onError={(e) => {
                            e.target.src = '/placeholder-image.svg'
                          }}
                        />
                      </div>
                      <div className="ml-3">
                        <div className="text-xs font-medium text-gray-900">
                          {review.productId?.name || 'Sản phẩm không xác định'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {renderStars(review.rating)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-xs text-gray-900 max-w-xs truncate">
                      {review.comment}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(
                        review.status
                      )}`}
                    >
                      {getStatusText(review.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs font-medium">
                    <div className="flex space-x-1">
                      {review.status !== 'approved' && (
                        <button
                          onClick={() => updateReviewStatus(review._id, 'approved')}
                          className="p-1 text-green-600 hover:text-green-900 hover:bg-green-50 rounded transition-colors duration-200"
                          title="Duyệt đánh giá"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </button>
                      )}
                      {review.status !== 'rejected' && (
                        <button
                          onClick={() => updateReviewStatus(review._id, 'rejected')}
                          className="p-1 text-red-600 hover:text-red-900 hover:bg-red-50 rounded transition-colors duration-200"
                          title="Từ chối đánh giá"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                      {review.status !== 'pending' && (
                        <button
                          onClick={() => updateReviewStatus(review._id, 'pending')}
                          className="p-1 text-yellow-600 hover:text-yellow-900 hover:bg-yellow-50 rounded transition-colors duration-200"
                          title="Chuyển sang chờ duyệt"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                );
              }) : null}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center mt-4 space-x-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Trước
          </button>
          
          <span className="px-3 py-1.5 text-xs text-gray-700">
            Trang {currentPage} của {totalPages}
          </span>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Tiếp theo
          </button>
        </div>
      )}

      {/* Review Detail Modal */}
      {showModal && selectedReview && selectedReview._id && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50" onClick={closeReviewModal}>
          <div className="relative top-20 mx-auto p-4 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="mt-3">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-medium text-gray-900">Chi tiết đánh giá</h3>
                <button
                  onClick={closeReviewModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="text-2xl">&times;</span>
                </button>
              </div>

              <div className="space-y-3">
                {/* User Info */}
                <div className="flex items-center space-x-3">
                  <div>
                    <h4 className="text-xs font-medium text-gray-500">Người dùng</h4>
                    <p className="text-sm text-gray-900">{selectedReview.userId?.name || 'Người dùng không xác định'}</p>
                    <p className="text-xs text-gray-500">{selectedReview.userId?.email || 'Không có email'}</p>
                    {selectedReview.verifiedPurchase && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-1">
                        Mua hàng đã xác minh
                      </span>
                    )}
                  </div>
                </div>

                {/* Product Info */}
                <div className="flex items-center space-x-3">
                  <img
                    src={selectedReview.productId?.image?.[0] || '/placeholder-image.svg'}
                    alt={selectedReview.productId?.name || 'Product'}
                    className="w-12 h-12 object-cover rounded"
                    onError={(e) => {
                      e.target.src = '/placeholder-image.svg'
                    }}
                  />
                  <div>
                    <h4 className="text-xs font-medium text-gray-500">Sản phẩm</h4>
                    <p className="text-sm text-gray-900">{selectedReview.productId?.name || 'Sản phẩm không xác định'}</p>
                  </div>
                </div>

                {/* Rating */}
                <div>
                  <h4 className="text-xs font-medium text-gray-500">Đánh giá</h4>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(star => (
                      <span
                        key={star}
                        className={`text-lg ${star <= selectedReview.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>

                {/* Comment */}
                <div>
                  <h4 className="text-xs font-medium text-gray-500">Bình luận</h4>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">{selectedReview.comment}</p>
                </div>

                {/* Status */}
                <div>
                  <h4 className="text-xs font-medium text-gray-500">Trạng thái</h4>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(
                      selectedReview.status
                    )}`}
                  >
                    {getStatusText(selectedReview.status)}
                  </span>
                </div>

                {/* Date */}
                <div>
                  <h4 className="text-xs font-medium text-gray-500">Ngày</h4>
                  <p className="text-sm text-gray-900">{new Date(selectedReview.createdAt).toLocaleDateString('vi-VN')}</p>
                </div>

                {/* Actions */}
                <div className="flex space-x-2 pt-3 border-t">
                  {selectedReview.status !== 'approved' && (
                    <button
                      onClick={() => {
                        updateReviewStatus(selectedReview._id, 'approved')
                        closeReviewModal()
                      }}
                      className="p-1.5 text-green-600 hover:text-green-900 hover:bg-green-50 rounded transition-colors duration-200"
                      title="Duyệt đánh giá"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                  )}
                  {selectedReview.status !== 'rejected' && (
                    <button
                      onClick={() => {
                        updateReviewStatus(selectedReview._id, 'rejected')
                        closeReviewModal()
                      }}
                      className="p-1.5 text-red-600 hover:text-red-900 hover:bg-red-50 rounded transition-colors duration-200"
                      title="Từ chối đánh giá"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                  {selectedReview.status !== 'pending' && (
                    <button
                      onClick={() => {
                        updateReviewStatus(selectedReview._id, 'pending')
                        closeReviewModal()
                      }}
                      className="p-1.5 text-yellow-600 hover:text-yellow-900 hover:bg-yellow-50 rounded transition-colors duration-200"
                      title="Chuyển sang chờ duyệt"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReviewManagement
