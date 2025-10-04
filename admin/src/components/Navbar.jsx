
import CurrencySelector from './CurrencySelector'
const Navbar = ({setToken}) => {


  return (
    <div className='sticky top-0 z-40 flex items-center justify-end py-4 px-6 bg-white border-b border-gray-200 md:ml-64 shadow-sm'>
      {/* Right Section - Language/Currency Selector and Logout */}
      <div className='flex items-center gap-2 md:gap-4'>
        {/* Currency Selector */}
        <div className='hidden md:block'>
          <CurrencySelector />
        </div>

        {/* Logout Button */}
        <button 
          onClick={() => setToken("")} 
          className='bg-red-500 text-white px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm hover:bg-red-600 transition-colors font-medium flex items-center'
        >
          <svg className='h-5 w-5' fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span className='hidden md:inline ml-2'>Logout</span>
        </button>
      </div>
    </div>
  )
}

export default Navbar
