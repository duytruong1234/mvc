import React, { useContext, useEffect, useState, useCallback } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import WishlistButton from '../components/WishlistButton'
import { Link } from 'react-router-dom'

const MyReviews = () => {
  const { navigate, backendUrl, token } = useContext(ShopContext)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchUserReviews = useCallback(async () => {
    try {
      const response = await fetch(`${backendUrl}/api/review/user`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      const data = await response.json()
      if (data.success) {
        setReviews(data.reviews)
      }
    } catch (error) {
      console.error('Error fetching reviews:', error)
    } finally {
      setLoading(false)
    }
  }, [backendUrl, token])

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }
    fetchUserReviews()
  }, [token, navigate, fetchUserReviews])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Title text1="ĐÁNH GIÁ" text2="CỦA TÔI" />
        
        {reviews.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">Chưa có đánh giá nào</h3>
            <p className="text-gray-600 mb-6">Hãy mua hàng và đánh giá sản phẩm để nhận xét của bạn xuất hiện ở đây.</p>
            <Link to="/collection" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
              Khám phá sản phẩm
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review._id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <img 
                      src={review.productId?.image?.[0] || '/placeholder-product.jpg'} 
                      alt={review.productId?.name || 'Product'} 
                      className="w-16 h-16 object-cover rounded-lg"
                      loading="lazy"
                    />
                    <div>
                      <Link 
                        to={`/product/${review.productId?._id}`} 
                        className="font-medium text-gray-900 hover:text-blue-600 transition-colors"
                      >
                        {review.productId?.name || 'Sản phẩm không tồn tại'}
                      </Link>
                      <div className="flex items-center mt-1">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={`text-lg ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                            ★
                          </span>
                        ))}
                        <span className="ml-2 text-sm text-gray-600">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <WishlistButton productId={review.productId?._id} />
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                  {review.images && review.images.length > 0 && (
                    <div className="flex space-x-2 mt-4">
                      {review.images.map((image, index) => (
                        <img 
                          key={index} 
                          src={image} 
                          alt={`Review ${index + 1}`} 
                          className="w-20 h-20 object-cover rounded-lg border"
                          loading="lazy"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyReviews