import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { backendUrl } from '../config/config'
import { toast } from 'react-toastify'

const List = ({ token }) => {

  const [list, setList] = useState([])
  const [loading, setLoading] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [productToDelete, setProductToDelete] = useState(null)

  const fetchList = async () => {
    setLoading(true)
    try {
      const response = await axios.get(backendUrl + '/api/product/list')
      if (response.data.success) {
        setList(response.data.products);
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const removeProduct = async (id) => {
    const product = list.find(item => item._id === id)
    setProductToDelete(product)
    setShowDeleteModal(true)
  }

  const confirmDelete = async () => {
    if (!productToDelete) return
    
    try {
      const response = await axios.post(backendUrl + '/api/product/remove', { id: productToDelete._id }, {
        headers: { token }
      })
      
      if (response.data.success) {
        toast.success(response.data.message)
        await fetchList() // Refresh list after deletion
        setShowDeleteModal(false)
        setProductToDelete(null)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }
  }

  const cancelDelete = () => {
    setShowDeleteModal(false)
    setProductToDelete(null)
  }

  useEffect(() => {
    fetchList()
  }, [])
  return (
    <div className="min-h-screen bg-gray-50">
      

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Page Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">🛡️ Danh Sách Thiết Bị Bảo Hộ</h2>
              <div className="text-sm text-gray-500">
                Tổng: {list.length} sản phẩm
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                <span className="ml-3 text-gray-600 font-medium">Đang tải danh sách...</span>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Table Header - Desktop */}
                <div className="hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr_1fr] items-center py-3 px-4 bg-gray-50 text-sm font-semibold text-gray-700 rounded-lg border">
                  <span>Hình Ảnh</span>
                  <span>Tên Sản Phẩm</span>
                  <span>Loại Bảo Hộ</span>
                  <span>Cấp Độ An Toàn</span>
                  <span>Giá</span>
                  <span className="text-center">Thao Tác</span>
                </div>

                {/* Product Items */}
                {list.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📦</div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Không có sản phẩm nào</h3>
                    <p className="text-gray-600">Danh sách sản phẩm hiện đang trống</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {list.map((item, index) => (
                      <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200">
                        {/* Mobile Layout */}
                        <div className="md:hidden space-y-3">
                          <div className="flex items-start gap-3">
                            <img
                              className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                              src={item.image && item.image[0]}
                              alt={item.name}
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-gray-900 text-sm leading-tight">{item.name}</h3>
                              <p className="text-xs text-gray-600 mt-1 capitalize">{item.category?.replace('-', ' ')}</p>
                              <div className="mt-2">
                                {item.safetyLevel === 'basic' && <span className="inline-flex px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">🔵 Cơ bản</span>}
                                {item.safetyLevel === 'standard' && <span className="inline-flex px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">🟢 Tiêu chuẩn</span>}
                                {item.safetyLevel === 'high' && <span className="inline-flex px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">🟡 Cao</span>}
                                {item.safetyLevel === 'premium' && <span className="inline-flex px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">🔴 Cao cấp</span>}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="font-bold text-green-600 text-lg">
                              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                            </p>
                            <button
                              onClick={() => removeProduct(item._id)}
                              className="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center hover:bg-red-200 transition-colors"
                              title="Xóa sản phẩm"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        {/* Desktop Layout */}
                        <div className="hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr_1fr] items-center gap-4">
                          <img
                            className="w-12 h-12 object-cover rounded-lg"
                            src={item.image && item.image[0]}
                            alt={item.name}
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">{item.name}</p>
                            <p className="text-sm text-gray-500">ID: {item._id}</p>
                          </div>
                          <p className="text-gray-600 capitalize text-sm">{item.category?.replace('-', ' ')}</p>
                          <div>
                            {item.safetyLevel === 'basic' && <span className="inline-flex px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">🔵 Cơ bản</span>}
                            {item.safetyLevel === 'standard' && <span className="inline-flex px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">🟢 Tiêu chuẩn</span>}
                            {item.safetyLevel === 'high' && <span className="inline-flex px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">🟡 Cao</span>}
                            {item.safetyLevel === 'premium' && <span className="inline-flex px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">🔴 Cao cấp</span>}
                          </div>
                          <p className="font-semibold text-green-600">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                          </p>
                          <div className="flex justify-center">
                            <button
                              onClick={() => removeProduct(item._id)}
                              className="w-8 h-8 bg-red-100 text-red-600 rounded-full flex items-center justify-center hover:bg-red-200 transition-colors"
                              title="Xóa sản phẩm"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl'>
            <div className='text-center'>
              {/* Icon */}
              <div className='w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4'>
                <svg className='w-8 h-8 text-red-600' fill='currentColor' viewBox='0 0 20 20'>
                  <path fillRule='evenodd' d='M9 2a1 1 0 000 2h2a1 1 0 100-2H9z' clipRule='evenodd' />
                  <path fillRule='evenodd' d='M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z' clipRule='evenodd' />
                </svg>
              </div>
              
              {/* Title */}
              <h3 className='text-xl font-bold text-gray-900 mb-2'>Xóa Sản Phẩm</h3>
              
              {/* Message */}
              <p className='text-gray-600 mb-6'>
                Bạn có chắc chắn muốn xóa "{productToDelete?.name}"? Hành động này không thể hoàn tác.
              </p>

              {/* Product Preview */}
              {productToDelete && (
                <div className='flex items-center justify-center gap-3 p-3 bg-gray-50 rounded-lg mb-6'>
                  <img 
                    className='w-12 h-12 object-cover rounded-md' 
                    src={productToDelete.image && productToDelete.image[0]} 
                    alt={productToDelete.name}
                  />
                  <div className='text-left'>
                    <p className='font-medium text-gray-800'>{productToDelete.name}</p>
                    <p className='text-sm text-gray-500'>{productToDelete.category} • {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(productToDelete.price)}</p>
                  </div>
                </div>
              )}
              
              {/* Buttons */}
              <div className='flex gap-3'>
                <button
                  onClick={cancelDelete}
                  className='flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors'
                >
                  Hủy
                </button>
                <button
                  onClick={confirmDelete}
                  className='flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors'
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default List
