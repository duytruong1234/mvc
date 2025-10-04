import React from 'react'

const Footer = () => {
  return (
    <footer className="bg-gray-50 mt-20">
      <div className="px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]">
        <div className='flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 pt-10 text-sm'>

          <div>
            <div className='flex items-center gap-3 mb-5 group'>
              <div className='w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105'>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="flex flex-col">
                <h1 className='text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent'>SafetyPro</h1>
                <span className="text-xs text-gray-500 font-medium">Thiết bị bảo hộ</span>
              </div>
            </div>
            <p className='w-full md:w-2/3 text-gray-600 leading-relaxed'>
              SafetyPro - Đối tác tin cậy cho an toàn lao động tại Việt Nam. Chúng tôi cung cấp các giải pháp bảo hộ chất lượng cao, đạt chuẩn quốc tế, giúp bảo vệ sức khỏe và an toàn cho người lao động trong mọi ngành nghề.
            </p>
          </div>

          <div>
            <p className='text-xl font-medium mb-5'>CÔNG TY</p>
            <ul className='flex flex-col gap-1 text-gray-600'>
              <li className="hover:text-gray-900 cursor-pointer">Trang chủ</li>
              <li className="hover:text-gray-900 cursor-pointer">Về chúng tôi</li>
              <li className="hover:text-gray-900 cursor-pointer">Sản phẩm</li>
              <li className="hover:text-gray-900 cursor-pointer">Chứng nhận</li>
              <li className="hover:text-gray-900 cursor-pointer">Chính sách bảo mật</li>
            </ul>
          </div>

          <div>
            <p className='text-xl font-medium mb-5'>LIÊN HỆ</p>
            <ul className='flex flex-col gap-1 text-gray-600'>
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                +84 28 1234 5678
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                contact@safetypro.vn
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                123 Đường ABC, Quận 1, TP.HCM
              </li>
            </ul>
          </div>

        </div>

        <div className="border-t border-gray-200">
          <p className='py-5 text-sm text-center text-gray-600'>Bản quyền 2024@ SafetyPro.vn - Tất cả quyền được bảo lưu.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer