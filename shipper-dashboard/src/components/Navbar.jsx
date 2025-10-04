import React from 'react'

const Navbar = ({ shipperData, logout }) => {
  return (
    <div className='sticky top-0 z-40 flex items-center justify-end py-4 px-6 bg-white border-b border-gray-200 md:ml-64 shadow-sm'>
      {/* Right Section - Language Selector, Shipper Info and Logout */}
      <div className='flex items-center gap-2 md:gap-4'>
        {/* Shipper Info */}
        {shipperData && (
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-700">{shipperData.name}</p>
              <p className="text-xs text-gray-500">
                <span className={`inline-block w-2 h-2 rounded-full mr-1 ${
                  shipperData.status === 'rảnh' ? 'bg-green-400' : 'bg-yellow-400'
                }`}></span>
                {shipperData.status}
              </p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {shipperData.name.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        )}

        {/* Logout Button */}
        <button
          onClick={logout}
          className='bg-red-500 text-white px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm hover:bg-red-600 transition-colors font-medium'
        >
          <span className='hidden md:inline'>Đăng xuất</span>
          <span className='md:hidden'>
            <svg className='h-4 w-4' fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </span>
        </button>
      </div>
    </div>
  )
}

export default Navbar