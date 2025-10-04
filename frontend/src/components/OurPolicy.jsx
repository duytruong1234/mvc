import React from 'react'
import { assets } from '../assets/assets'

const OurPolicy = () => {
  const policies = [
    {
      icon: assets.exchange_icon,
      title: "Đổi Trả Dễ Dàng",
      description: "Chính sách đổi trả không rắc rối trong vòng 30 ngày",
      color: "from-blue-500 to-blue-600"
    },
    {
      icon: assets.quality_icon,
      title: "Đảm Bảo Chất Lượng",
      description: "Sản phẩm đạt chuẩn quốc tế với bảo hành 12 tháng",
      color: "from-green-500 to-green-600"
    },
    {
      icon: assets.support_img,
      title: "Hỗ Trợ 24/7",
      description: "Đội ngũ chăm sóc khách hàng luôn sẵn sàng hỗ trợ",
      color: "from-purple-500 to-purple-600"
    }
  ];

  return (
    <div className='py-12'>
      <div className='px-4'>
        <div className='text-center mb-12'>
          <h2 className='text-2xl md:text-3xl font-bold text-gray-900 mb-4'>
            Cam Kết Của Chúng Tôi
          </h2>
          <p className='text-gray-600 max-w-2xl mx-auto'>
            Chúng tôi cam kết mang đến cho bạn những sản phẩm chất lượng cao và dịch vụ tốt nhất
          </p>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
          {policies.map((policy, index) => (
            <div
              key={index}
              className='group relative bg-white rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100'
            >
              {/* Background Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${policy.color} opacity-0 group-hover:opacity-5 rounded-xl transition-opacity duration-300`}></div>

              {/* Icon */}
              <div className={`inline-flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br ${policy.color} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <img
                  src={policy.icon}
                  className='w-8 h-8 filter brightness-0 invert'
                  alt={policy.title}
                />
              </div>

              {/* Content */}
              <div className='relative z-10'>
                <h3 className='text-lg font-bold text-gray-900 mb-2 group-hover:text-gray-800 transition-colors'>
                  {policy.title}
                </h3>
                <p className='text-sm text-gray-600 leading-relaxed'>
                  {policy.description}
                </p>
              </div>

              {/* Decorative Element */}
              <div className={`absolute top-4 right-4 w-20 h-20 bg-gradient-to-br ${policy.color} opacity-10 rounded-full blur-xl group-hover:opacity-20 transition-opacity duration-300`}></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default OurPolicy