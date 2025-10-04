import React, { useContext, useEffect, useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ShopContext } from '../context/ShopContext'
import { assets } from '../assets/assets'
import RelatedProducts from '../components/RelatedProducts'
import ReviewSection from '../components/ReviewSection'
import { toast } from 'react-toastify'
import axios from 'axios'

const Product = () => {

  const { productId } = useParams();
  const { products, addToCart, backendUrl } = useContext(ShopContext);
  const [productData, setProductData] = useState(false);
  const [image, setImage] = useState('');
  const [size, setSize] = useState('');
  const [showZoomModal, setShowZoomModal] = useState(false);

  const fetchProductData = useCallback(async () => {
    // First try to find product in local products array
    const localProduct = products.find((item) => item._id === productId);
    
    if (localProduct) {
      setProductData(localProduct);
      setImage(localProduct.image[0]);
      return;
    }
    
    // If not found locally, fetch from API
    try {
      console.log('Product not found locally, fetching from API:', productId);
      const response = await axios.post(`${backendUrl}/api/product/single`, { productId });
      
      if (response.data.success) {
        const apiProduct = response.data.product;
        setProductData(apiProduct);
        setImage(apiProduct.image[0]);
        console.log('Product fetched from API:', apiProduct.name);
      } else {
        console.error('Failed to fetch product from API:', response.data.message);
        toast.error('Không thể tải thông tin sản phẩm');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Lỗi khi tải sản phẩm');
    }
  }, [productId, products, backendUrl])

  useEffect(() => {
    fetchProductData();
  }, [fetchProductData])

  // Navigation functions for image gallery
  const nextImage = () => {
    const currentIndex = productData.image.indexOf(image);
    const nextIndex = (currentIndex + 1) % productData.image.length;
    setImage(productData.image[nextIndex]);
  };

  const prevImage = () => {
    const currentIndex = productData.image.indexOf(image);
    const prevIndex = currentIndex === 0 ? productData.image.length - 1 : currentIndex - 1;
    setImage(productData.image[prevIndex]);
  };

  const [activeTab, setActiveTab] = useState('description');

  return productData ? (
    <>
      <Helmet>
        <title>{productData.name} - SafetyPro</title>
        <meta name="description" content={`${productData.description.substring(0, 160)}... Mua ngay thiết bị bảo hộ chất lượng cao.`} />
        <meta name="keywords" content={`${productData.name}, thiết bị bảo hộ, an toàn lao động, SafetyPro`} />
        <meta property="og:title" content={`${productData.name} - SafetyPro`} />
        <meta property="og:description" content={productData.description.substring(0, 160)} />
        <meta property="og:image" content={productData.image[0]} />
        <meta property="og:url" content={`https://safetypro.vn/product/${productData._id}`} />
        <meta property="og:type" content="product" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${productData.name} - SafetyPro`} />
        <meta name="twitter:description" content={productData.description.substring(0, 160)} />
        <meta name="twitter:image" content={productData.image[0]} />
        <link rel="canonical" href={`https://safetypro.vn/product/${productData._id}`} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            "name": productData.name,
            "description": productData.description,
            "image": productData.image,
            "brand": {
              "@type": "Brand",
              "name": "SafetyPro"
            },
            "offers": {
              "@type": "Offer",
              "priceCurrency": "VND",
              "price": productData.price,
              "availability": "https://schema.org/InStock",
              "seller": {
                "@type": "Organization",
                "name": "SafetyPro"
              }
            },
            "aggregateRating": productData.totalReviews > 0 ? {
              "@type": "AggregateRating",
              "ratingValue": productData.averageRating,
              "reviewCount": productData.totalReviews
            } : undefined,
            "category": productData.category
          })}
        </script>
      </Helmet>
      <div className='border-t-2 pt-10 transition-opacity ease-in duration-500 opacity-100'>
      {/* Product Data */}
      <div className='flex gap-12 sm:gap-12 flex-col sm:flex-row'>

        {/* Product Images */}
        <div className='flex-1 flex flex-col-reverse gap-3 sm:flex-row'>
          <div className='flex sm:flex-col overflow-x-auto sm:overflow-y-scroll justify-between sm:justify-normal sm:w-[18.7%] w-full scrollbar-hide'>
            <div className='flex sm:flex-col gap-2 sm:gap-0 w-max sm:w-full'>
              {
                productData.image.map((item, index) => (
                  <img
                    onClick={() => setImage(item)}
                    src={item}
                    key={index}
                    className={`w-20 h-20 sm:w-full sm:h-auto sm:mb-3 flex-shrink-0 cursor-pointer rounded-lg transition-all duration-300 hover:border-2 hover:border-blue-500 hover:shadow-lg hover:scale-105 object-cover ${
                      image === item ? 'border-2 border-blue-600 shadow-md' : 'border-2 border-gray-200'
                    }`}
                    alt={`Product thumbnail ${index + 1}`}
                    loading="lazy"
                  />
                ))
              }
            </div>
          </div>
          <div className='w-full sm:w-[80%] relative'>
            <img className='w-full h-auto rounded-lg cursor-pointer' src={image} alt={productData.name} onClick={() => setShowZoomModal(true)} loading="lazy" />

            {/* Hot Product Badge */}
            {(productData.averageRating >= 4.5 || productData.totalReviews >= 50 || productData.isHot) && (
              <div className='absolute top-4 left-4 bg-gradient-to-r from-red-500 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg animate-pulse'>
                🔥 {productData.isHot ? 'NÓNG' : productData.averageRating >= 4.8 ? 'YÊU THÍCH' : 'BÁN CHẠY'}
              </div>
            )}

            {/* Navigation Arrows - only show if more than 1 image */}
            {productData.image.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className='absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110'
                >
                  <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path>
                  </svg>
                </button>
                <button
                  onClick={nextImage}
                  className='absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110'
                >
                  <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </button>
              </>
            )}

            {/* Zoom Button */}
            <button
              onClick={() => setShowZoomModal(true)}
              className='absolute top-4 right-4 bg-white/80 hover:bg-white p-2 rounded-full shadow-lg transition-all duration-300 hover:scale-110'
            >
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"></path>
              </svg>
            </button>
          </div>
        </div>

        {/* -------- Product Info -------- */}
        <div className='flex-1'>
          <h1 className='font-medium text-2xl mt-2'>{productData.name}</h1>
          <div className='flex items-center gap-1 mt-2'>
            {/* Dynamic rating display */}
            {[1, 2, 3, 4, 5].map(star => (
              <img
                key={star}
                src={star <= Math.round(productData.averageRating || 0) ? assets.star_icon : assets.star_dull_icon}
                alt={`Star ${star} rating`}
                className="w-3 h-3"
              />
            ))}
            <p className='pl-2'>({productData.totalReviews || 0})</p>
          </div>
          
          {/* Price display - show sale price if on sale */}
          {productData.onSale && productData.salePrice && productData.salePrice < productData.price ? (
            <div className='mt-5 space-y-2'>
              {/* Original price with strikethrough */}
              <p className='text-xl text-gray-500 line-through'>
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productData.price)}
              </p>
              {/* Sale price - prominent */}
              <div className="flex items-center gap-3">
                <p className='text-3xl font-bold text-red-600'>
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productData.salePrice)}
                </p>
                <span className="bg-red-100 text-red-600 text-sm px-3 py-1 rounded-full font-bold">
                  -{productData.discountPercentage || Math.round(((productData.price - productData.salePrice) / productData.price) * 100)}%
                </span>
                {productData.isFlashSale && (
                  <span className="bg-red-500 text-white text-sm px-3 py-1 rounded-full font-bold animate-pulse">
                    🔥 KHUYẾN MÃI SẮP HẾT
                  </span>
                )}
              </div>
              {/* Savings display */}
              <p className="text-green-600 font-medium">
                Tiết kiệm: {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productData.price - productData.salePrice)}
              </p>
            </div>
          ) : (
            <p className='mt-5 text-3xl font-medium'>
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productData.price)}
            </p>
          )}
          
          {/* Stock Status */}
          {productData.stock !== undefined && (
            <div className='mt-3'>
              {productData.stock === 0 ? (
                <span className='text-red-600 font-medium text-sm bg-red-100 px-3 py-1 rounded-full'>
                  Hết hàng
                </span>
              ) : productData.stock <= 5 ? (
                <span className='text-orange-600 font-medium text-sm bg-orange-100 px-3 py-1 rounded-full'>
                  Chỉ còn {productData.stock} sản phẩm
                </span>
              ) : (
                <span className='text-green-600 font-medium text-sm bg-green-100 px-3 py-1 rounded-full'>
                  Còn hàng ({productData.stock} sản phẩm)
                </span>
              )}
            </div>
          )}
          
          <p className='mt-5 text-gray-500 md:w-4/5'>{productData.description}</p>
          <div className='flex flex-col gap-4 my-8'>
            {/* Size Selection - Modern UI */}
            <div>
              <label className="block mb-3 text-gray-700 font-semibold text-sm">Chọn size:</label>
              <div className='flex gap-2 flex-wrap'>
                {productData.sizes.map((item, index) => {
                  // Find stock for this size
                  const sizeStock = productData.stockBySize?.find(s => s.size === item)?.quantity || 0;
                  const isOutOfStock = sizeStock === 0;
                  const isSelected = item === size;

                  return (
                    <button
                      key={index}
                      onClick={() => !isOutOfStock && setSize(item)}
                      disabled={isOutOfStock}
                      className={`relative px-4 py-3 font-semibold rounded-lg border-2 transition-all duration-200 transform hover:scale-105 ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-md ring-2 ring-blue-200'
                          : isOutOfStock
                          ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'
                          : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-blue-50 hover:shadow-sm'
                      }`}
                      title={isOutOfStock ? `Kích cỡ ${item} tạm hết hàng` : `Chọn kích cỡ ${item}`}
                    >
                      {item}
                      {isOutOfStock && (
                        <span className="absolute -top-1 -right-1 bg-gray-400 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          ×
                        </span>
                      )}
                      {sizeStock > 0 && sizeStock <= 3 && !isSelected && (
                        <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                          {sizeStock}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stock Status Badge */}
            {size && productData.stockBySize && (
              <div className="flex items-center gap-2">
                {(() => {
                  const selectedSizeStock = productData.stockBySize.find(s => s.size === size)?.quantity || 0;
                  if (selectedSizeStock === 0) {
                    return (
                      <span className="inline-flex items-center bg-red-100 text-red-700 text-sm px-3 py-1 rounded-full">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                                                Kích cỡ {size} hết hàng
                      </span>
                    );
                  } else if (selectedSizeStock <= 3) {
                    return (
                      <span className="inline-flex items-center bg-orange-100 text-orange-700 text-sm px-3 py-1 rounded-full">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                        </svg>
                        Chỉ còn {selectedSizeStock} kích cỡ {size}
                      </span>
                    );
                  } else {
                    return (
                      <span className="inline-flex items-center bg-green-100 text-green-700 text-sm px-3 py-1 rounded-full">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        Kích cỡ {size} còn hàng ({selectedSizeStock})
                      </span>
                    );
                  }
                })()}
              </div>
            )}
          </div>
          {/* Nút thêm vào giỏ hàng hiện đại */}
          <button
            onClick={() => {
              if (!size) {
                toast.error('Vui lòng chọn size');
                return;
              }

              const selectedSizeStock = productData.stockBySize?.find(s => s.size === size)?.quantity || productData.stock || 0;
              if (selectedSizeStock === 0) {
                toast.error('Sản phẩm này đã hết hàng');
                return;
              }

              addToCart(productData._id, size);
            }}
            disabled={!size || (productData.stockBySize?.find(s => s.size === size)?.quantity || productData.stock || 0) === 0}
            className={`w-full mt-6 px-8 py-4 text-base font-bold rounded-xl shadow-lg transition-all duration-300 transform ${
              !size || (productData.stockBySize?.find(s => s.size === size)?.quantity || productData.stock || 0) === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 hover:shadow-xl hover:scale-105 active:scale-95'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              {!size ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"></path>
                  </svg>
                  Chọn size trước
                </>
              ) : (productData.stockBySize?.find(s => s.size === size)?.quantity || productData.stock || 0) === 0 ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                  Hết hàng
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.1 5H19M7 13v8a2 2 0 002 2h10a2 2 0 002-2v-3"></path>
                  </svg>
                  Thêm vào giỏ hàng
                </>
              )}
            </div>
          </button>
          <hr className='mt-8 sm:w-4/5' />
          <div className='text-sm text-gray-500 mt-5 flex flex-col gap-1'>
            <p>100% Sản phẩm chính hãng.</p>
            <p>Sản phẩm này hỗ trợ thanh toán khi nhận hàng.</p>
            <p>Chính sách đổi trả dễ dàng trong vòng 7 ngày.</p>
          </div>
        </div>
      </div>

      {/* ---------- Mô tả & Phần đánh giá ---------- */}
      <div className='mt-20'>
        {/* Tab Navigation */}
        <div className='flex border-b border-gray-200 mb-8'>
          <button
            onClick={() => setActiveTab('description')}
            className={`px-8 py-4 text-lg font-medium transition-all duration-300 ${
              activeTab === 'description'
                ? 'border-b-2 border-blue-500 text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-blue-500 hover:bg-gray-50'
            }`}
          >
            Mô tả sản phẩm
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-8 py-4 text-lg font-medium transition-all duration-300 ${
              activeTab === 'reviews'
                ? 'border-b-2 border-blue-500 text-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-blue-500 hover:bg-gray-50'
            }`}
          >
            Đánh giá ({productData.totalReviews || 0})
          </button>
        </div>

        {/* Tab Content */}
        <div className='min-h-[400px]'>
          {/* Description Tab */}
          {activeTab === 'description' && (
            <div className='space-y-8'>
              <div className='bg-white rounded-2xl shadow-lg p-8 border border-gray-100'>
                <h3 className='text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3'>
                  <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  Mô tả sản phẩm
                </h3>

                <div className='prose prose-lg max-w-none text-gray-700 leading-relaxed'>
                  <p className='text-lg mb-6'>
                    {productData.description || 'Sản phẩm chất lượng cao với thiết kế hiện đại và tiện dụng. Được sản xuất từ vật liệu tốt nhất, mang đến sự thoải mái và phong cách cho người sử dụng.'}
                  </p>

                  <div className='grid md:grid-cols-2 gap-8 mt-8'>
                    <div className='space-y-4'>
                      <h4 className='text-xl font-semibold text-gray-900 flex items-center gap-2'>
                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                        Tính năng nổi bật
                      </h4>
                      <ul className='space-y-3'>
                        <li className='flex items-start gap-3'>
                          <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          <span>Thiết kế hiện đại, phong cách trẻ trung</span>
                        </li>
                        <li className='flex items-start gap-3'>
                          <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          <span>Chất liệu cao cấp, bền bỉ theo thời gian</span>
                        </li>
                        <li className='flex items-start gap-3'>
                          <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          <span>Độ thoải mái tối ưu cho người sử dụng</span>
                        </li>
                      </ul>
                    </div>

                    <div className='space-y-4'>
                      <h4 className='text-xl font-semibold text-gray-900 flex items-center gap-2'>
                        <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                        </svg>
                        Lợi ích
                      </h4>
                      <ul className='space-y-3'>
                        <li className='flex items-start gap-3'>
                          <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                          </svg>
                          <span>Tăng sự tự tin và phong cách</span>
                        </li>
                        <li className='flex items-start gap-3'>
                          <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                          </svg>
                          <span>Giá trị sử dụng lâu dài</span>
                        </li>
                        <li className='flex items-start gap-3'>
                          <svg className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                          </svg>
                          <span>Dễ dàng phối hợp với nhiều trang phục</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div className='space-y-8'>
              {/* Reviews Section */}
              <ReviewSection productId={productId} />
            </div>
          )}
        </div>
      </div>

      {/* ---------- Display related products ---------- */}
      <RelatedProducts category={productData.category} subCategory={productData.subCategory} excludeProductId={productId}/>

      {/* Zoom Modal */}
      {showZoomModal && (
        <div className='fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50' onClick={() => setShowZoomModal(false)}>
          <div className='relative max-w-4xl max-h-screen p-4'>
            <img
              src={image}
              alt={productData.name}
              className='max-w-full max-h-full object-contain'
              onClick={(e) => e.stopPropagation()}
              loading="lazy"
            />
            {/* Close Button */}
            <button
              onClick={() => setShowZoomModal(false)}
              className='absolute top-2 right-2 bg-white/80 hover:bg-white p-2 rounded-full shadow-lg transition-all duration-300 hover:scale-110'
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </div>
      )}

    </div>
    </>
  ) : <div className=' opacity-0'></div>
}

export default Product
