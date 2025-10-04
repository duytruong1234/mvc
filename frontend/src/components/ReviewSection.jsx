import React, { useState, useEffect, useContext, useCallback, useRef } from 'react'
import { ShopContext } from '../context/ShopContext'
import { assets } from '../assets/assets'
import Title from './Title'

const ReviewSection = ({ productId }) => {
  const { backendUrl, token, userData } = useContext(ShopContext)
  const [reviews, setReviews] = useState([])
  const [ratingStats, setRatingStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' })
  const [sortBy, setSortBy] = useState('createdAt')
  const [canReview, setCanReview] = useState(false)
  const [userReview, setUserReview] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // Use ref to prevent multiple API calls
  const loadingRef = useRef(false)
  const submittingRef = useRef(false)

  const loadReviews = useCallback(async () => {
    if (loadingRef.current) return

    try {
      loadingRef.current = true
      setLoading(true)

      const response = await fetch(`${backendUrl}/api/review/product`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          productId,
          page: currentPage,
          limit: 10,
          sortBy,
          sortOrder: -1
        })
      })

      const data = await response.json()
      if (data.success) {
        setReviews(data.reviews)
        setRatingStats(data.ratingStats)
        setTotalPages(data.pagination.totalPages)

        // Kiểm tra user đã review chưa
        if (token && userData && userData._id) {
          const userReviewExists = data.reviews.find(review => review.userId && review.userId._id === userData._id)
          setUserReview(userReviewExists)
        }
      }
    } catch (error) {
      console.error('Error loading reviews:', error)
    } finally {
      setLoading(false)
      loadingRef.current = false
    }
  }, [backendUrl, productId, currentPage, sortBy, token, userData])

  const checkCanReview = useCallback(async () => {
    if (!token || !userData || !userData._id) {
      setCanReview(false)
      return
    }

    try {
      // Kiểm tra user đã mua sản phẩm chưa thông qua orders
      const response = await fetch(`${backendUrl}/api/order/userorders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token
        }
      })

      const data = await response.json()

      if (data.success) {
        const hasOrdered = data.orders.some(order => {
          const hasProduct = order.items && order.items.some(item => item._id === productId);
          const validStatus = ['Order Placed', 'Packing', 'Shipped', 'Out for delivery', 'Delivered'].includes(order.status);
          return hasProduct && validStatus;
        });

        setCanReview(hasOrdered && !userReview)
      }
    } catch (error) {
      console.error('Error checking review eligibility:', error)
      setCanReview(false)
    }
  }, [backendUrl, token, productId, userData, userReview])

  // Load reviews khi component mount hoặc khi dependencies thay đổi
  useEffect(() => {
    if (productId) {
      loadReviews()
    }
  }, [productId, currentPage, sortBy, loadReviews])

  // Kiểm tra quyền review khi userData hoặc userReview thay đổi
  useEffect(() => {
    if (productId && token && userData) {
      checkCanReview()
    }
  }, [productId, token, userData, userReview, checkCanReview])

  // Scroll to reviews section if hash is present in URL
  useEffect(() => {
    const hash = window.location.hash
    if (hash === '#reviews') {
      setTimeout(() => {
        const reviewSection = document.getElementById('reviews-section')
        if (reviewSection) {
          reviewSection.scrollIntoView({ behavior: 'smooth' })
          // Auto open review form if user can review
          if (canReview && !userReview) {
            setShowReviewForm(true)
          }
        }
      }, 500) // Delay to ensure component is rendered
    }
  }, [canReview, userReview])

  const submitReview = async () => {
    if (!token) {
      alert('Vui lòng đăng nhập để gửi đánh giá')
      return
    }

    if (!newReview.comment.trim()) {
      alert('Vui lòng nhập nội dung đánh giá')
      return
    }

    if (submittingRef.current) return

    try {
      submittingRef.current = true
      setSubmitting(true)

      const response = await fetch(`${backendUrl}/api/review/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token
        },
        body: JSON.stringify({
          productId,
          rating: newReview.rating,
          comment: newReview.comment
        })
      })

      const data = await response.json()
      if (data.success) {
        // Reset form
        setShowReviewForm(false)
        setNewReview({ rating: 5, comment: '' })

        // Reload reviews with a small delay to prevent flickering
        setTimeout(() => {
          loadReviews()
        }, 100)

        alert('Đánh giá đã được gửi thành công!')
      } else {
        alert(data.message || 'Có lỗi xảy ra khi gửi đánh giá')
      }
    } catch (error) {
      console.error('Error submitting review:', error)
      alert('Có lỗi xảy ra khi gửi đánh giá')
    } finally {
      setSubmitting(false)
      submittingRef.current = false
    }
  }

  const markHelpful = async (reviewId) => {
    if (!token) {
      alert('Vui lòng đăng nhập để đánh dấu đánh giá hữu ích')
      return
    }

    try {
      const response = await fetch(`${backendUrl}/api/review/helpful`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token
        },
        body: JSON.stringify({ reviewId })
      })

      const data = await response.json()
      if (data.success) {
        // Update local state instead of reloading all reviews
        setReviews(prevReviews =>
          prevReviews.map(review =>
            review._id === reviewId
              ? { ...review, helpfulVotes: (review.helpfulVotes || 0) + 1 }
              : review
          )
        )
      }
    } catch (error) {
      console.error('Error marking review helpful:', error)
    }
  }

  const renderStars = (rating, size = 'w-4 h-4') => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <img
            key={star}
            src={star <= rating ? assets.star_icon : assets.star_dull_icon}
            alt=""
            className={size}
          />
        ))}
      </div>
    )
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN')
  }

  return (
    <div id="reviews-section" className="space-y-6" style={{scrollMarginTop: '100px'}}>
      {/* Rating Overview */}
      <div className='bg-white rounded-lg p-4 sm:p-6 border border-gray-200'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4'>
          <h3 className='text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2'>
            <span className="text-yellow-500">★</span>
            Đánh giá sản phẩm
          </h3>
          <div className='text-center sm:text-right'>
            <div className='flex items-center justify-center sm:justify-end gap-2 mb-1'>
              <div className='flex items-center gap-1'>
                {renderStars(Math.round(ratingStats.averageRating), 'w-5 h-5')}
              </div>
              <span className='text-xl font-bold text-gray-900'>{ratingStats.averageRating.toFixed(1)}</span>
            </div>
            <p className='text-gray-600 text-sm'>Dựa trên {ratingStats.totalReviews} đánh giá</p>
          </div>
        </div>

        {/* Rating Distribution */}
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
          <div className='space-y-3'>
            {[5, 4, 3, 2, 1].map(rating => {
              const count = ratingStats.ratingBreakdown[rating] || 0
              const percentage = ratingStats.totalReviews > 0 ? (count / ratingStats.totalReviews) * 100 : 0

              return (
                <div key={rating} className='flex items-center gap-3'>
                  <span className='text-sm font-medium w-6 sm:w-8'>{rating}★</span>
                  <div className='flex-1 bg-gray-200 rounded h-2'>
                    <div
                      className='bg-yellow-400 h-2 rounded'
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className='text-sm text-gray-600 w-6 sm:w-8'>{count}</span>
                </div>
              )
            })}
          </div>

          <div className='space-y-4'>
            <div className='bg-white rounded-xl p-4 shadow-sm'>
              <h4 className='font-semibold text-gray-900 mb-2'>Tóm tắt đánh giá</h4>
              <div className='space-y-2 text-sm'>
                <div className='flex justify-between'>
                  <span className='text-gray-600'>Chất lượng:</span>
                  <span className='font-medium'>{(ratingStats.averageRating * 0.9).toFixed(1)}/5</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-gray-600'>Thiết kế:</span>
                  <span className='font-medium'>{(ratingStats.averageRating * 0.95).toFixed(1)}/5</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-gray-600'>Giá cả:</span>
                  <span className='font-medium'>{(ratingStats.averageRating * 0.85).toFixed(1)}/5</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Form */}
      {token ? (
        canReview ? (
          <div className="bg-white rounded-lg p-4 sm:p-6 border border-gray-200">
            {!showReviewForm ? (
              <button
                onClick={() => setShowReviewForm(true)}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded font-medium hover:bg-blue-700"
              >
                ✍️ Viết đánh giá của bạn
              </button>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <span className="text-blue-500">✍️</span>
                  Viết đánh giá
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Đánh giá của bạn</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        onClick={() => setNewReview(prev => ({ ...prev, rating: star }))}
                        className="focus:outline-none"
                      >
                        <img
                          src={star <= newReview.rating ? assets.star_icon : assets.star_dull_icon}
                          alt=""
                          className="w-6 h-6 sm:w-8 sm:h-8"
                        />
                      </button>
                    ))}
                    <span className="ml-2 sm:ml-3 text-gray-600 self-center text-sm">
                      {newReview.rating}/5 sao
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nội dung đánh giá</label>
                  <textarea
                    value={newReview.comment}
                    onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                    placeholder="Hãy chia sẻ trải nghiệm của bạn về sản phẩm này..."
                    className="w-full p-3 border border-gray-300 rounded h-24 sm:h-32 resize-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    maxLength={1000}
                  />
                  <div className="text-xs text-gray-500 mt-1 text-right">
                    {newReview.comment.length}/1000 ký tự
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={submitReview}
                    disabled={submitting || !newReview.comment.trim()}
                    className="flex-1 bg-green-600 text-white py-2 px-4 rounded font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Đang gửi...' : '📤 Gửi đánh giá'}
                  </button>
                  <button
                    onClick={() => {
                      setShowReviewForm(false)
                      setNewReview({ rating: 5, comment: '' })
                    }}
                    className="px-4 py-2 border border-gray-300 rounded font-medium hover:bg-gray-50"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : userReview ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <p className="text-sm text-green-700 font-medium">Bạn đã đánh giá sản phẩm này rồi!</p>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
              </svg>
              <p className="text-sm text-yellow-700 font-medium">Bạn cần mua sản phẩm này để có thể đánh giá.</p>
            </div>
          </div>
        )
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path>
            </svg>
            <p className="text-sm text-blue-700">
              <a href="/auth/login" className="font-medium underline hover:text-blue-800">Đăng nhập</a> để viết đánh giá.
            </p>
          </div>
        </div>
      )}

      {/* Sort Options */}
      {reviews.length > 0 && (
        <div className="flex items-center justify-between bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"></path>
            </svg>
            <span className="text-sm font-medium text-gray-700">Sắp xếp theo:</span>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="createdAt">Mới nhất</option>
            <option value="rating">Đánh giá cao</option>
            <option value="helpfulVotes">Hữu ích nhất</option>
          </select>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Đang tải đánh giá...</p>
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có đánh giá nào</h3>
          <p className="text-gray-600">Hãy là người đầu tiên đánh giá sản phẩm này!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(review => (
            <div key={review._id} className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {review.userId && review.userId.name ? review.userId.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{review.userId ? review.userId.name : 'Người dùng'}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1">
                        {renderStars(review.rating, 'w-3 h-3')}
                      </div>
                      {review.verifiedPurchase && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                          ✓ Đã mua
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-500">
                  {formatDate(review.createdAt)}
                </div>
              </div>

              <p className="text-gray-700 mb-3 leading-relaxed text-sm">{review.comment}</p>

              <div className="flex items-center justify-between">
                <button
                  onClick={() => markHelpful(review._id)}
                  className="flex items-center gap-1 text-gray-500 hover:text-blue-600 transition-colors text-xs font-medium"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"></path>
                  </svg>
                  Hữu ích ({review.helpfulVotes || 0})
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modern Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
            </svg>
            Trước
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pageNum === currentPage
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white"
          >
            Sau
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}

export default ReviewSection