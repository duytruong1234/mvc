import React, { useContext, useState, useEffect } from 'react'
import { ShopContext } from '../context/ShopContext'
import { assets } from '../assets/assets';
import { useLocation } from 'react-router-dom';

const SearchBar = () => {

    const { search, setSearch, showSearch, setShowSearch } = useContext(ShopContext);
    const [visible, setVisible] = useState(false);
    const location = useLocation();

    useEffect(() => {
        if (location.pathname.includes('collection') && showSearch) {
            setVisible(true);
        }
        else {
            setVisible(false);
        }
    }, [location, showSearch]);

    return showSearch && visible ? (
        <div className='border-t border-b bg-gradient-to-r from-blue-50 to-orange-50 text-center py-8 shadow-lg'>
            <div className='max-w-4xl mx-auto px-4'>
                <div className='relative'>
                    <div className='flex items-center justify-center border-2 border-blue-200 bg-white px-6 py-4 mx-3 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:border-orange-300'>
                        <input
                            value={search}
                            onChange={(e)=>setSearch(e.target.value)}
                            className='flex-1 outline-none bg-transparent text-lg placeholder-gray-400 font-medium'
                            type="text"
                            placeholder='Tìm kiếm sản phẩm bảo hộ...'
                        />
                        <div className='flex items-center gap-3'>
                            <div className='w-px h-6 bg-gray-300'></div>
                            <button className='bg-gradient-to-r from-blue-500 to-orange-500 text-white px-6 py-2 rounded-xl hover:from-blue-600 hover:to-orange-600 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105'>
                                <img className='w-5 inline mr-2' src={assets.search_icon} alt="" />
                                Tìm Kiếm
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={()=>setShowSearch(false)}
                        className='absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors duration-300 flex items-center justify-center shadow-lg'
                    >
                        <svg className='w-4 h-4' fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Popular Search Terms */}
                <div className='mt-6 flex flex-wrap justify-center gap-3'>
                    <span className='text-sm text-gray-600 font-medium'>Tìm kiếm phổ biến:</span>
                    {['Mũ bảo hộ', 'Găng tay', 'Kính an toàn', 'Giày bảo hộ'].map((term, index) => (
                        <button
                            key={index}
                            onClick={() => setSearch(term)}
                            className='px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-300 shadow-sm hover:shadow-md'
                        >
                            {term}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    ) : null
}

export default SearchBar
