import React, { memo } from 'react'
import { Link } from 'react-router-dom'
import { FiEye } from 'react-icons/fi'
import { useCurrency } from '../context/CurrencyContext'
import WishlistButton from './WishlistButton'
import Skeleton from './Skeleton'

const ProductItem = memo(({ id, image, name, price, stock, stockBySize, averageRating, protectionType, onSale, salePrice, discountPercentage, safetyLevel, material, loading = false }) => {
  const { formatPrice } = useCurrency()
  
  // Debug: Log safety data - only for products with issues
  if (name && name.includes('urqwqwqwq')) {
    console.log(`Product ${name}:`, {
      protectionType,
      safetyLevel, 
      material,
      materialType: typeof material,
      materialValue: material
    })
  }
  
  // Ensure image is an array and has at least one element
  const imageUrl = Array.isArray(image) && image.length > 0 ? image[0] : image

  // Calculate total stock from stockBySize if available, otherwise use stock
  const totalStock = stockBySize && stockBySize.length > 0 
    ? stockBySize.reduce((total, sizeStock) => total + sizeStock.quantity, 0)
    : stock || 0

  // Determine stock status
  const getStockStatus = () => {
    if (totalStock === 0) return { text: 'Hết hàng', color: 'text-gray-600', bg: 'bg-gray-100' }
    if (totalStock <= 5) return { text: 'Sắp hết', color: 'text-orange-600', bg: 'bg-orange-100' }
    return { text: 'Còn hàng', color: 'text-green-700', bg: 'bg-green-100' }
  }

  const stockStatus = getStockStatus()

  // Calculate current price (use sale price if on sale)
  const currentPrice = onSale && salePrice ? salePrice : price
  const originalPrice = price
  const isOnSale = onSale && salePrice && salePrice < price

  // Get protection type display for category
  const getCategoryDisplay = (types) => {
    if (!types || types.length === 0) return 'THIẾT BỊ BẢO HỘ'
    
    const typeMap = {
      'head': 'MŨ BẢO HỘ',
      'eye': 'KÍNH AN TOÀN', 
      'hand': 'GĂNG TAY BẢO HỘ',
      'foot': 'GIÀY BẢO HỘ',
      'body': 'QUẦN ÁO BẢO HỘ',
      'respiratory': 'MẶT NẠ & KHẨU TRANG',
      'hearing': 'BẢO VỆ THÍNH GIÁC',
      'fall': 'CHỐNG NGÃ'
    }
    return typeMap[types[0]] || 'THIẾT BỊ BẢO HỘ'
  }
  const renderStars = (rating) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <span key={i} className="text-yellow-400 drop-shadow-sm">★</span>
        )
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <span key={i} className="text-yellow-400 opacity-60 drop-shadow-sm">★</span>
        )
      } else {
        stars.push(
          <span key={i} className="text-yellow-400 drop-shadow-sm">★</span>
        )
      }
    }
    return stars
  }

  if (loading) {
    return <Skeleton variant="product-card" />
  }

  return (
    <div className='bg-white rounded-xl shadow-lg overflow-hidden group hover:shadow-2xl hover:shadow-blue-500/20 hover:scale-[1.02] transition-all duration-300 relative h-auto lg:h-[480px] flex flex-col border border-gray-100 hover:border-blue-200'>
      
      <Link to={`/product/${id}`} className="flex flex-col flex-grow">
        {/* Product Image */}
        <div className='relative overflow-hidden h-[200px] lg:h-[200px]'>
          <img 
            className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-300' 
            src={imageUrl} 
            alt={name}
            loading="lazy"
          />
          
          {/* Sale badge - Top Left */}
          {isOnSale && (
            <div className="absolute top-3 left-3 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg transform hover:scale-110 transition-all duration-300 animate-pulse">
              -{discountPercentage || Math.round(((originalPrice - salePrice) / originalPrice) * 100)}% OFF
            </div>
          )}

          {/* Wishlist Button - Top Right */}
          <div className="absolute top-3 right-3">
            <WishlistButton productId={id} size="sm" />
          </div>
        </div>

        {/* Product Info */}
        <div className='p-4 flex flex-col flex-grow'>
          <div className="flex flex-col space-y-3 flex-grow">
            {/* Product Name */}
            <h3 className='text-lg font-bold text-gray-900 line-clamp-2 leading-tight'>
              {name}
            </h3>

            {/* Safety Specifications */}
            <div className="flex flex-wrap gap-1">
              {protectionType && protectionType.length > 0 && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium whitespace-nowrap">
                  🛡️ {getCategoryDisplay(protectionType)}
                </span>
              )}
              {safetyLevel && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium whitespace-nowrap">
                  ⭐ {safetyLevel}
                </span>
              )}
              {/* Always show material if it exists, for debugging */}
              {material && (
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-medium whitespace-nowrap">
                  ⚙️ {typeof material === 'string' ? material : (material?.primary || 'N/A')}
                </span>
              )}
            </div>
          
            {/* Rating - Always render to maintain consistent height */}
            <div className="flex-grow">
            {averageRating > 0 && (
              <div className="flex items-center gap-1">
                <div className="flex text-sm">
                  {renderStars(averageRating)}
                </div>
                <span className="text-xs text-gray-400">
                  {averageRating.toFixed(1)}
                </span>
              </div>
            )}
          </div>
          </div>
          
          {/* Price and Stock Status Row */}
          <div className="mt-4 flex flex-col gap-1">
            {/* Old Price (if on sale) */}
            {isOnSale && (
              <div className="flex items-center">
                <span className="text-sm text-gray-400 line-through">{formatPrice(originalPrice)}</span>
              </div>
            )}
            {/* New Price and Stock Status */}
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xl font-bold ${isOnSale ? 'text-orange-600' : 'text-gray-900'}`}>{formatPrice(currentPrice)}</span>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${stockStatus.color} ${stockStatus.bg} whitespace-nowrap flex items-center gap-1`}>
                {stockStatus.text === 'Còn hàng' && <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>}
                {stockStatus.text === 'Sắp hết' && <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>}
                {stockStatus.text === 'Hết hàng' && <span className="w-1.5 h-1.5 bg-gray-500 rounded-full"></span>}
                {stockStatus.text}
              </span>
            </div>
          </div>
        </div>
      </Link>

      {/* View Product Button */}
      <div className="px-4 pb-4 mt-auto">
        <Link to={`/product/${id}`}>
          <button className="w-full py-2 bg-blue-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:bg-blue-700 transform hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-2">
            <FiEye className="w-5 h-5" />
            Xem sản phẩm
          </button>
        </Link>
      </div>
    </div>
  )
})

ProductItem.displayName = 'ProductItem'

export default ProductItem