import React, { useState } from 'react'
import axios from 'axios'
import { backendUrl } from '../config/config'
import { toast } from 'react-toastify'

const Add = ({ token }) => {

  const [image1, setImage1] = useState(false)
  const [image2, setImage2] = useState(false)
  const [image3, setImage3] = useState(false)
  const [image4, setImage4] = useState(false)

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [category, setCategory] = useState("head-protection")
  const [subCategory, setSubCategory] = useState("safety-helmets")
  const [bestseller, setBestseller] = useState(false)
  const [sizes, setSizes] = useState([]) // Will store objects: {size: 'S', quantity: 10}
  const [loading, setLoading] = useState(false)

  // Sale/Discount fields
  const [onSale, setOnSale] = useState(false)
  const [salePrice, setSalePrice] = useState("")
  const [saleStartDate, setSaleStartDate] = useState("")
  const [saleEndDate, setSaleEndDate] = useState("")
  const [isFlashSale, setIsFlashSale] = useState(false)

  // Simplified Safety Fields
  const [protectionType, setProtectionType] = useState([])
  const [safetyLevel, setSafetyLevel] = useState("standard")
  const [material, setMaterial] = useState("")

  // Safety related options
  const protectionTypes = ['head', 'eye', 'hand', 'foot', 'body', 'respiratory', 'hearing', 'fall']

  // Size management functions
  const addSize = (size) => {
    if (!sizes.find(s => s.size === size)) {
      setSizes([...sizes, { size, quantity: 1 }])
    }
  }

  const removeSize = (size) => {
    setSizes(sizes.filter(s => s.size !== size))
  }

  const updateSizeQuantity = (size, quantity) => {
    setSizes(sizes.map(s =>
      s.size === size ? { ...s, quantity: parseInt(quantity) || 0 } : s
    ))
  }

  const onSubmitHandler = async (e) => {
    e.preventDefault()

    // Validation
    if (!name.trim()) {
      toast.error('Vui lòng nhập tên sản phẩm')
      return
    }
    if (!description.trim()) {
      toast.error('Vui lòng nhập mô tả sản phẩm')
      return
    }
    if (!price || price <= 0) {
      toast.error('Vui lòng nhập giá hợp lệ')
      return
    }
    if (sizes.length === 0) {
      toast.error('Vui lòng chọn ít nhất một size')
      return
    }

    // Validate sale price if product is on sale
    if (onSale) {
      if (!salePrice || salePrice <= 0) {
        toast.error('Vui lòng nhập giá sau giảm hợp lệ')
        return
      }
      if (parseFloat(salePrice) >= parseFloat(price)) {
        toast.error('Giá sau giảm phải nhỏ hơn giá gốc')
        return
      }
    }

    // Check if all sizes have quantity
    const invalidSizes = sizes.filter(sizeObj => !sizeObj.quantity || sizeObj.quantity <= 0)
    if (invalidSizes.length > 0) {
      toast.error('Vui lòng nhập số lượng cho tất cả các size đã chọn')
      return
    }

    if (protectionType.length === 0) {
      toast.error('Vui lòng chọn loại bảo hộ')
      return
    }

    setLoading(true)

    try {
      const formData = new FormData()

      // Basic fields
      formData.append("name", name)
      formData.append("description", description)
      formData.append("price", price)
      formData.append("category", category)
      formData.append("subCategory", subCategory)
      formData.append("bestseller", bestseller)
      formData.append("sizes", JSON.stringify(sizes.map(s => s.size)))
      formData.append("stockBySize", JSON.stringify(sizes))

      // Simplified safety fields
      formData.append("protectionType", JSON.stringify(protectionType))
      formData.append("safetyLevel", safetyLevel)
      formData.append("material", JSON.stringify({ primary: material }))

      // Sale/discount fields
      formData.append("onSale", onSale)
      if (onSale && salePrice) {
        formData.append("salePrice", salePrice)
        formData.append("isFlashSale", isFlashSale)
        if (saleStartDate) formData.append("saleStartDate", saleStartDate)
        if (saleEndDate) formData.append("saleEndDate", saleEndDate)
      }

      // Images
      image1 && formData.append("image1", image1)
      image2 && formData.append("image2", image2)
      image3 && formData.append("image3", image3)
      image4 && formData.append("image4", image4)

      const response = await axios.post(backendUrl + '/api/product/add', formData, {
        headers: {
          token: token
        }
      })

      if (response.data.success) {
        toast.success('Thêm sản phẩm thành công!')
        // Reset form
        setName('')
        setDescription('')
        setPrice('')
        setImage1(false)
        setImage2(false)
        setImage3(false)
        setImage4(false)
        setSizes([])
        setBestseller(false)
        setProtectionType([])
        setSafetyLevel("standard")
        setMaterial("")
        setOnSale(false)
        setSalePrice("")
        setSaleStartDate("")
        setSaleEndDate("")
        setIsFlashSale(false)
      } else {
        toast.error(response.data.message)
      }

    } catch (error) {
      console.log('Error details:', error)
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
     

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Page Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Thông Tin Sản Phẩm</h2>
                <p className="text-sm text-gray-600">Điền đầy đủ thông tin để thêm sản phẩm mới</p>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="p-6">
            <form onSubmit={onSubmitHandler} className='space-y-8'>
              {/* Images Upload */}
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className='text-lg font-semibold text-gray-800'>Hình Ảnh Sản Phẩm</h3>
                    <p className="text-sm text-gray-600">Upload tối đa 4 hình ảnh, kích thước tối ưu 800x800px</p>
                  </div>
                </div>

                <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                  {[image1, image2, image3, image4].map((image, index) => (
                    <label key={index} htmlFor={`image${index + 1}`} className='cursor-pointer group'>
                      <div className='aspect-square bg-white border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden hover:border-blue-400 hover:bg-blue-50 transition-all duration-200 group-hover:shadow-md'>
                        {!image ? (
                          <div className='text-center text-gray-400 p-4'>
                            <svg className="w-8 h-8 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            <div className='text-xs font-medium'>Thêm ảnh</div>
                            <div className='text-xs text-gray-300 mt-1'>Click để chọn</div>
                          </div>
                        ) : (
                          <div className="relative w-full h-full">
                            <img
                              className='w-full h-full object-cover'
                              src={URL.createObjectURL(image)}
                              alt=""
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
                              <svg className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </div>
                          </div>
                        )}
                      </div>
                      <input
                        onChange={(e) => {
                          const setters = [setImage1, setImage2, setImage3, setImage4]
                          setters[index](e.target.files[0])
                        }}
                        type="file"
                        id={`image${index + 1}`}
                        hidden
                        accept="image/*"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Basic Information */}
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className='text-lg font-semibold text-gray-800'>Thông Tin Cơ Bản</h3>
                    <p className="text-sm text-gray-600">Thông tin bắt buộc để tạo sản phẩm</p>
                  </div>
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Tên Sản Phẩm <span className="text-red-500">*</span>
                    </label>
                    <input
                      onChange={(e)=>setName(e.target.value)}
                      value={name}
                      className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 bg-white'
                      type="text"
                      placeholder='VD: Mũ Bảo Hộ Công Nghiệp'
                      required
                    />
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                      Giá (VND) <span className="text-red-500">*</span>
                    </label>
                    <input
                      onChange={(e) => setPrice(e.target.value)}
                      value={price}
                      className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 bg-white'
                      type="number"
                      placeholder='250000'
                      min="0"
                      step="1000"
                      required
                    />
                  </div>
                </div>

                <div className='mt-6'>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Mô Tả <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    onChange={(e)=>setDescription(e.target.value)}
                    value={description}
                    className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-vertical transition-all duration-200 bg-white'
                    rows="4"
                    placeholder='Mô tả chi tiết về sản phẩm, tính năng, công dụng...'
                    required
                  />
                </div>
              </div>

              {/* Categories */}
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className='text-lg font-semibold text-gray-800'>Phân Loại Sản Phẩm</h3>
                    <p className="text-sm text-gray-600">Chọn danh mục phù hợp cho sản phẩm</p>
                  </div>
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>Loại Bảo Hộ</label>
                    <select
                      onChange={(e)=>setCategory(e.target.value)}
                      value={category}
                      className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 bg-white'
                    >
                      <option value="head-protection">🪖 Bảo hộ đầu</option>
                      <option value="eye-face-protection">👓 Bảo hộ mắt & mặt</option>
                      <option value="hand-protection">🧤 Bảo hộ tay</option>
                      <option value="foot-protection">👢 Bảo hộ chân</option>
                      <option value="body-protection">🦺 Bảo hộ thân</option>
                      <option value="respiratory-protection">😷 Bảo hộ hô hấp</option>
                      <option value="hearing-protection">🔇 Bảo hộ thính giác</option>
                      <option value="fall-protection">🪢 Chống ngã</option>
                    </select>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>Sản Phẩm Cụ Thể</label>
                    <select
                      onChange={(e)=>setSubCategory(e.target.value)}
                      value={subCategory}
                      className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 bg-white'
                    >
                      <option value="safety-helmets">Mũ bảo hộ</option>
                      <option value="safety-glasses">Kính bảo hộ</option>
                      <option value="work-gloves">Găng tay làm việc</option>
                      <option value="cut-resistant">Găng chống cắt</option>
                      <option value="steel-toe">Giày mũi thép</option>
                      <option value="safety-vests">Áo phản quang</option>
                      <option value="dust-masks">Khẩu trang</option>
                      <option value="harnesses">Dây an toàn</option>
                      <option value="earplugs">Nút tai</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Safety Specifications */}
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className='text-lg font-semibold text-gray-800'>Thông Số An Toàn</h3>
                    <p className="text-sm text-gray-600">Cấu hình các thông số bảo hộ</p>
                  </div>
                </div>

                <div className='mb-6'>
                  <label className='block text-sm font-medium text-gray-700 mb-3'>
                    Loại Bảo Hộ <span className="text-red-500">*</span>
                  </label>
                  <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                    {protectionTypes.map(type => (
                      <label key={type} className='flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 hover:bg-blue-50 transition-all duration-200'>
                        <input
                          type="checkbox"
                          checked={protectionType.includes(type)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setProtectionType([...protectionType, type])
                            } else {
                              setProtectionType(protectionType.filter(t => t !== type))
                            }
                          }}
                          className='w-4 h-4 text-blue-600 rounded focus:ring-blue-500'
                        />
                        <span className='text-sm font-medium capitalize text-gray-700'>{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>Cấp Độ</label>
                    <select
                      onChange={(e)=>setSafetyLevel(e.target.value)}
                      value={safetyLevel}
                      className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 bg-white'
                    >
                      <option value="standard">🔵 Tiêu chuẩn</option>
                      <option value="high">🟡 Cao</option>
                      <option value="premium">🔴 Cao cấp</option>
                    </select>
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>Chất Liệu</label>
                    <input
                      onChange={(e)=>setMaterial(e.target.value)}
                      value={material}
                      className='w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-200 bg-white'
                      type="text"
                      placeholder='ABS, Polycarbonate...'
                    />
                  </div>
                </div>
              </div>

              {/* Sizes and Inventory */}
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className='text-lg font-semibold text-gray-800'>Kích Thước & Số Lượng</h3>
                    <p className="text-sm text-gray-600">Quản lý size và tồn kho</p>
                  </div>
                </div>

                <div className='mb-6'>
                  <label className='block text-sm font-medium text-gray-700 mb-3'>
                    Kích Thước Có Sẵn <span className="text-red-500">*</span>
                  </label>
                  <div className='grid grid-cols-3 md:grid-cols-7 gap-3'>
                    {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'].map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          const sizeObj = sizes.find(s => s.size === size)
                          if (sizeObj) {
                            removeSize(size)
                          } else {
                            addSize(size)
                          }
                        }}
                        className={`${sizes.find(s => s.size === size)
                          ? "bg-blue-100 text-blue-800 border-blue-300 shadow-sm"
                          : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                        } px-4 py-3 border-2 rounded-lg font-medium transition-all duration-200 text-sm`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {sizes.length > 0 && (
                  <div>
                    <label className='block text-sm font-medium text-gray-700 mb-3'>Số Lượng Theo Size</label>
                    <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                      {sizes.map(sizeObj => (
                        <div key={sizeObj.size} className='bg-white p-4 border border-gray-200 rounded-lg'>
                          <div className='flex items-center justify-between mb-2'>
                            <span className='font-semibold text-gray-700 text-sm'>{sizeObj.size}</span>
                            <span className='text-xs text-gray-500'>sản phẩm</span>
                          </div>
                          <input
                            type="number"
                            min="0"
                            value={sizeObj.quantity}
                            onChange={(e) => updateSizeQuantity(sizeObj.size, e.target.value)}
                            className='w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm font-medium'
                            placeholder="0"
                          />
                        </div>
                      ))}
                    </div>
                    <div className='mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg'>
                      <div className='flex items-center gap-2'>
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                        <span className='text-sm font-medium text-blue-800'>
                          Tổng số lượng: <strong>{sizes.reduce((total, sizeObj) => total + (sizeObj.quantity || 0), 0)}</strong> sản phẩm
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Additional Options */}
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className='text-lg font-semibold text-gray-800'>Tùy Chọn Khác</h3>
                    <p className="text-sm text-gray-600">Cài đặt bổ sung cho sản phẩm</p>
                  </div>
                </div>

                {/* Best Seller Checkbox */}
                <div className='mb-6 p-4 bg-white border border-gray-200 rounded-lg'>
                  <label className='flex items-center gap-3 cursor-pointer'>
                    <input
                      type="checkbox"
                      checked={bestseller}
                      onChange={(e) => setBestseller(e.target.checked)}
                      className='w-5 h-5 text-yellow-600 rounded focus:ring-yellow-500'
                    />
                    <div className="flex-1">
                      <span className='text-sm font-medium text-gray-800'>🏆 Sản phẩm bán chạy</span>
                      <p className="text-xs text-gray-600 mt-1">Sản phẩm sẽ hiển thị ở mục "Sản phẩm bán chạy" trên trang chủ</p>
                    </div>
                  </label>
                </div>

                {/* Sale Product Checkbox */}
                <div className='mb-6 p-4 bg-white border border-gray-200 rounded-lg'>
                  <label className='flex items-center gap-3 cursor-pointer'>
                    <input
                      type="checkbox"
                      checked={onSale}
                      onChange={(e) => setOnSale(e.target.checked)}
                      className='w-5 h-5 text-red-600 rounded focus:ring-red-500'
                    />
                    <div className="flex-1">
                      <span className='text-sm font-medium text-gray-800'>🔥 Sản phẩm giảm giá</span>
                      <p className="text-xs text-gray-600 mt-1">Sản phẩm sẽ hiển thị ở mục "Sản phẩm giảm giá" với badge SALE</p>
                    </div>
                  </label>
                </div>

                {/* Sale Details - Show only when onSale is checked */}
                {onSale && (
                  <div className='bg-red-50 border border-red-200 rounded-lg p-6 mt-4'>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                      </div>
                      <div>
                        <h4 className='text-lg font-semibold text-red-800'>Thông Tin Giảm Giá</h4>
                        <p className="text-sm text-red-600">Cấu hình chương trình giảm giá</p>
                      </div>
                    </div>

                    <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
                      <div>
                        <label className='block text-sm font-medium text-red-700 mb-2'>
                          Giá sau giảm (VND) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          value={salePrice}
                          onChange={(e) => setSalePrice(e.target.value)}
                          className='w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all duration-200 bg-white'
                          placeholder='180000'
                          min="0"
                          step="1000"
                          required={onSale}
                        />
                        {price && salePrice && (
                          <div className='mt-3 p-3 bg-green-50 border border-green-200 rounded-lg'>
                            <div className='flex items-center gap-2'>
                              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span className='text-sm font-medium text-green-800'>
                                Tiết kiệm: {new Intl.NumberFormat('vi-VN').format(price - salePrice)} VND
                                ({Math.round(((price - salePrice) / price) * 100)}% OFF)
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className='flex flex-col justify-end'>
                        <label className='flex items-center gap-3 mb-3 cursor-pointer'>
                          <input
                            type="checkbox"
                            checked={isFlashSale}
                            onChange={(e) => setIsFlashSale(e.target.checked)}
                            className='w-5 h-5 text-red-600 rounded focus:ring-red-500'
                          />
                          <div>
                            <span className='text-sm font-medium text-red-700'>⚡ Flash Sale</span>
                            <p className='text-xs text-red-600 mt-1'>Hiệu ứng đặc biệt + badge "FLASH"</p>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                      <div>
                        <label className='block text-sm font-medium text-red-700 mb-2'>
                          Ngày bắt đầu giảm giá
                        </label>
                        <input
                          type="datetime-local"
                          value={saleStartDate}
                          onChange={(e) => setSaleStartDate(e.target.value)}
                          className='w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all duration-200 bg-white'
                        />
                        <p className='text-xs text-red-600 mt-2'>Để trống nếu bắt đầu ngay</p>
                      </div>

                      <div>
                        <label className='block text-sm font-medium text-red-700 mb-2'>
                          Ngày kết thúc giảm giá
                        </label>
                        <input
                          type="datetime-local"
                          value={saleEndDate}
                          onChange={(e) => setSaleEndDate(e.target.value)}
                          className='w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all duration-200 bg-white'
                        />
                        <p className='text-xs text-red-600 mt-2'>Để trống nếu không có hạn</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className='flex justify-center pt-8 border-t border-gray-200'>
                <button
                  type="submit"
                  disabled={loading}
                  className={`${loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'
                  } text-white font-semibold py-4 px-12 rounded-lg transition-all duration-200 flex items-center gap-3 text-lg`}
                >
                  {loading ? (
                    <>
                      <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      🛡️ Thêm sản phẩm
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Add
