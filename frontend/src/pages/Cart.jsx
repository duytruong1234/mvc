import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import CartTotal from '../components/CartTotal'
import { useErrorHandler } from '../hooks/useErrorHandler'

const Cart = () => {
  const { cartItems, products, updateQuantity, navigate } = useContext(ShopContext);
  const { handleApiSuccess, handleApiError } = useErrorHandler();
  const [cartData, setCartData] = useState([]);
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [selectAll, setSelectAll] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCartData = async () => {
      setLoading(true);
      // Simulate loading time
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const tempData = [];
      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            tempData.push({
              id: items,
              size: item,
              quantity: cartItems[items][item]
            })
          }
        }
      }
      setCartData(tempData);
      setLoading(false);
      console.log(tempData);
    };
    
    loadCartData();
  }, [cartItems])

  // Handle select all items
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedItems(new Set());
      setSelectAll(false);
    } else {
      const allItemIds = new Set(cartData.map(item => `${item.id}-${item.size}`));
      setSelectedItems(allItemIds);
      setSelectAll(true);
    }
  };

  // Handle select individual item
  const handleSelectItem = (itemId, size) => {
    const itemKey = `${itemId}-${size}`;
    const newSelected = new Set(selectedItems);
    
    if (newSelected.has(itemKey)) {
      newSelected.delete(itemKey);
    } else {
      newSelected.add(itemKey);
    }
    
    setSelectedItems(newSelected);
    setSelectAll(newSelected.size === cartData.length);
  };

  // Handle bulk delete
  const handleBulkDelete = () => {
    try {
      selectedItems.forEach(itemKey => {
        const [itemId, size] = itemKey.split('-');
        updateQuantity(itemId, size, 0);
      });
      setSelectedItems(new Set());
      setSelectAll(false);
      handleApiSuccess(`${selectedItems.size} item(s) removed from cart successfully`);
    } catch (error) {
      handleApiError(error, 'Failed to remove items from cart');
    }
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {/* Header Section */}
        <div className='mb-8'>
          <div className='flex items-center justify-between mb-6'>
            <div>
              <h1 className='text-3xl font-bold text-gray-900 mb-2'>Giỏ hàng của bạn</h1>
              <p className='text-gray-600'>Xem và quản lý các sản phẩm trong giỏ hàng</p>
            </div>
            <div className='hidden sm:flex items-center space-x-4'>
              <div className='flex items-center space-x-2 text-sm text-gray-600'>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Giao hàng miễn phí từ 500k</span>
              </div>
            </div>
          </div>

          {/* Progress Steps */}
          <div className='flex items-center space-x-4 mb-6'>
            <div className='flex items-center'>
              <div className='w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold'>1</div>
              <span className='ml-2 text-sm font-medium text-blue-600'>Giỏ hàng</span>
            </div>
            <div className='w-8 h-px bg-gray-300'></div>
            <div className='flex items-center'>
              <div className='w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-sm font-semibold'>2</div>
              <span className='ml-2 text-sm font-medium text-gray-600'>Thanh toán</span>
            </div>
            <div className='w-8 h-px bg-gray-300'></div>
            <div className='flex items-center'>
              <div className='w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center text-sm font-semibold'>3</div>
              <span className='ml-2 text-sm font-medium text-gray-600'>Thanh toán thành công</span>
            </div>
          </div>
        </div>

        {/* Cart Content */}
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
          {/* Cart Items */}
          <div className='lg:col-span-2'>
            <div className='bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden'>
              {/* Header */}
              <div className='px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white'>
                <div className='flex items-center justify-between'>
                  <h2 className='text-lg font-semibold'>Sản phẩm trong giỏ ({cartData.length})</h2>
                  <div className='flex items-center space-x-4'>
                    <div className='flex items-center space-x-2'>
                      <input
                        type="checkbox"
                        checked={selectAll}
                        onChange={handleSelectAll}
                        className='w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500'
                      />
                      <span className='text-sm'>Chọn tất cả</span>
                    </div>
                    {selectedItems.size > 0 && (
                      <button
                        onClick={handleBulkDelete}
                        className='flex items-center space-x-2 px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors duration-200'
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span>Xóa ({selectedItems.size})</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Cart Items List */}
              <div className='divide-y divide-gray-100'>
                {loading ? (
                  // Skeleton Loading
                  Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className='p-6 animate-pulse'>
                      <div className='flex items-center space-x-4'>
                        <div className='w-4 h-4 bg-gray-200 rounded'></div>
                        <div className='w-20 h-20 bg-gray-200 rounded-xl'></div>
                        <div className='flex-1 space-y-2'>
                          <div className='h-4 bg-gray-200 rounded w-3/4'></div>
                          <div className='h-3 bg-gray-200 rounded w-1/2'></div>
                        </div>
                        <div className='w-20 h-6 bg-gray-200 rounded'></div>
                        <div className='flex space-x-2'>
                          <div className='w-8 h-8 bg-gray-200 rounded-full'></div>
                          <div className='w-12 h-8 bg-gray-200 rounded'></div>
                          <div className='w-8 h-8 bg-gray-200 rounded-full'></div>
                        </div>
                        <div className='w-8 h-8 bg-gray-200 rounded-full'></div>
                      </div>
                    </div>
                  ))
                ) : cartData.length === 0 ? (
                  <div className='py-16 px-6 text-center'>
                    <div className='w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center shadow-lg'>
                      <svg className="w-12 h-12 text-gray-400 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                    </div>
                    <h3 className='text-xl font-semibold text-gray-900 mb-2'>Giỏ hàng trống</h3>
                    <p className='text-gray-600 mb-6'>Hãy thêm sản phẩm vào giỏ hàng để tiếp tục mua sắm</p>
                    <button
                      onClick={() => navigate('/collection')}
                      className='inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 hover:shadow-xl active:scale-95 shadow-lg'
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Tiếp tục mua sắm
                    </button>
                  </div>
                ) : (
                  cartData.map((item, index) => {
                    const productData = products.find((product) => product._id === item.id);

                    return (
                      <div key={index} className='p-4 hover:bg-gray-50 transition-colors duration-200 border-b border-gray-100 last:border-b-0'>
                        <div className='flex flex-col sm:flex-row sm:items-center gap-4'>
                          {/* Checkbox and Image Row */}
                          <div className='flex items-center gap-4'>
                            <input
                              type="checkbox"
                              checked={selectedItems.has(`${item.id}-${item.size}`)}
                              onChange={() => handleSelectItem(item.id, item.size)}
                              className='w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500'
                            />

                            <div className='flex-shrink-0'>
                              <img
                                className='w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-gray-200'
                                src={productData.image[0]}
                                alt={productData.name}
                                loading="lazy"
                              />
                            </div>
                          </div>

                          {/* Product Details */}
                          <div className='flex-1 min-w-0'>
                            <h3 className='text-base sm:text-lg font-semibold text-gray-900 mb-1 truncate'>{productData.name}</h3>
                            <div className='flex flex-wrap items-center gap-2 text-sm text-gray-600'>
                              <span className='inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800'>
                                Size: {item.size}
                              </span>
                              <span className='text-gray-500'>SKU: {productData._id?.slice(-8)}</span>
                            </div>
                          </div>

                          {/* Price and Quantity */}  
                          <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full sm:w-auto'>
                            {/* Price */}
                            <div className='text-left sm:text-right flex-shrink-0'>
                              {productData.onSale && productData.salePrice && productData.salePrice < productData.price ? (
                                <div className="space-y-1">
                                  <span className='text-sm text-gray-500 line-through block'>
                                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productData.price)}
                                  </span>
                                  <div className="flex items-center justify-start sm:justify-end gap-2">
                                    <span className='text-lg font-bold text-red-600'>
                                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productData.salePrice)}
                                    </span>
                                    <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-bold whitespace-nowrap">
                                      -{productData.discountPercentage || Math.round(((productData.price - productData.salePrice) / productData.price) * 100)}%
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <span className='text-lg font-bold text-gray-900'>
                                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productData.price)}
                                </span>
                              )}
                            </div>

                            {/* Quantity Controls */}
                            <div className='flex items-center justify-center sm:justify-end gap-2 flex-shrink-0'>
                              <button
                                onClick={() => updateQuantity(item.id, item.size, Math.max(1, item.quantity - 1))}
                                className='w-8 h-8 rounded-full bg-gray-100 hover:bg-red-100 hover:text-red-600 flex items-center justify-center transition-colors'
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                </svg>
                              </button>
                              <input
                                className='w-12 px-2 py-1 text-center border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500'
                                type="number"
                                min={1}
                                value={item.quantity}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value === '' || value === '0') {
                                    updateQuantity(item.id, item.size, 1);
                                  } else {
                                    updateQuantity(item.id, item.size, Math.max(1, parseInt(value) || 1));
                                  }
                                }}
                              />
                              <button
                                onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                                className='w-8 h-8 rounded-full bg-gray-100 hover:bg-green-100 hover:text-green-600 flex items-center justify-center transition-colors'
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                              </button>
                            </div>

                            {/* Remove Button */}
                            <button
                              onClick={() => updateQuantity(item.id, item.size, 0)}
                              className='w-8 h-8 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 group relative overflow-hidden self-center sm:self-auto'
                            >
                              <svg className="w-4 h-4 text-red-600 group-hover:text-red-700 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              <div className='absolute inset-0 bg-red-300 opacity-0 group-hover:opacity-20 transition-opacity duration-200 rounded-full'></div>
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>

          {/* Cart Summary */}
          <div className='lg:col-span-1'>
            <div className='bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sticky top-6'>
              <CartTotal/>
              <div className='mt-6'>
                <button
                  onClick={() => navigate('/place-order')}
                  className='w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-4 px-6 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 hover:shadow-xl active:scale-95 flex items-center justify-center space-x-2 group'
                >
                  <svg className="w-5 h-5 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span>Tiến hành thanh toán</span>
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart
