import React from 'react'
import { Link } from 'react-router-dom'

const ProductCategories = () => {
  const categories = [
    {
      id: 1,
      name: 'Mũ Bảo Hộ',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          <circle cx="12" cy="12" r="3" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v6m-3-3h6" />
        </svg>
      ),
      description: 'Mũ bảo hộ chống va đập, mũ hàn, mũ an toàn',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'from-blue-50 to-blue-100'
    },
    {
      id: 2,
      name: 'Găng Tay',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2v6m-4-4h8" />
        </svg>
      ),
      description: 'Găng tay chống cắt, găng tay cách điện, găng tay hóa chất',
      color: 'from-green-500 to-green-600',
      bgColor: 'from-green-50 to-green-100'
    },
    {
      id: 3,
      name: 'Quần Áo Bảo Hộ',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12c-1 0-3-1-3-3s2-3 3-3M3 12c1 0 3-1 3-3s-2-3-3-3" />
          <rect x="9" y="6" width="6" height="12" rx="1" />
        </svg>
      ),
      description: 'Áo khoác, quần bảo hộ, áo phao, trang phục chuyên dụng',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'from-purple-50 to-purple-100'
    },
    {
      id: 4,
      name: 'Kính An Toàn',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-2 2m0 0l2 2m-2-2h-2" />
          <circle cx="9" cy="9" r="1" />
        </svg>
      ),
      description: 'Kính chống tia UV, kính hàn, kính chống va đập',
      color: 'from-orange-500 to-orange-600',
      bgColor: 'from-orange-50 to-orange-100'
    },
    {
      id: 5,
      name: 'Giày Bảo Hộ',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 12v3m-2-3v3m4-3v3" />
          <circle cx="7" cy="17" r="1" />
          <circle cx="17" cy="17" r="1" />
        </svg>
      ),
      description: 'Giày chống đâm thủng, giày cách điện, giày an toàn',
      color: 'from-red-500 to-red-600',
      bgColor: 'from-red-50 to-red-100'
    },
    {
      id: 6,
      name: 'Mặt Nạ & Khẩu Trang',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6" />
          <circle cx="15" cy="9" r="1" />
        </svg>
      ),
      description: 'Mặt nạ phòng độc, khẩu trang N95, mặt nạ hàn',
      color: 'from-teal-500 to-teal-600',
      bgColor: 'from-teal-50 to-teal-100'
    }
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-6 gap-8">
      {categories.map((category) => (
        <Link
          key={category.id}
          to={`/collection?category=${category.name.toLowerCase().replace(' ', '-')}`}
          className="group"
        >
          <div className="relative bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-3 border border-gray-100 overflow-hidden group-hover:border-[#189EFF]/20">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-20 h-20 opacity-5">
              <div className="w-full h-full bg-[#189EFF] rounded-full transform rotate-12 translate-x-4 -translate-y-4"></div>
            </div>

            {/* Icon */}
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#189EFF] to-blue-600 text-white rounded-2xl mb-4 shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
              {category.icon}
            </div>

            {/* Content */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#189EFF] transition-colors duration-300">
                {category.name}
              </h3>
              <p className="text-base text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-300 font-normal">
                {category.description}
              </p>
            </div>

            {/* Hover Effect */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#189EFF] to-blue-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-b-2xl"></div>
          </div>
        </Link>
      ))}
    </div>
  )
}

export default ProductCategories