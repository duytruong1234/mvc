import React, { useState } from 'react'

const NewsletterBox = () => {
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const onSubmitHandler = (event) => {
        event.preventDefault();
        if (email) {
            setIsSubmitted(true);
            setTimeout(() => {
                setIsSubmitted(false);
                setEmail('');
            }, 3000);
        }
    }

    return (
        <div className='bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 py-16 px-4'>
            <div className='text-center max-w-2xl mx-auto'>
                {/* Header */}
                <div className="mb-8">
                    <h3 className='text-2xl lg:text-3xl font-bold text-white mb-4'>
                        Đăng ký nhận tin để được <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">giảm 20%</span>
                    </h3>
                    <p className='text-blue-100 text-lg leading-relaxed'>
                        Nhận thông tin về sản phẩm mới, khuyến mãi đặc biệt và các tin tức thú vị từ SafetyPro
                    </p>
                </div>

            {/* Form */}
            {!isSubmitted ? (
                <form onSubmit={onSubmitHandler} className='relative'>
                    <div className='flex flex-col sm:flex-row gap-4 items-center justify-center'>
                        {/* Email Input */}
                        <div className='relative flex-1 max-w-md'>
                            <div className='absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none'>
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                </svg>
                            </div>
                            <input
                                className='w-full pl-12 pr-4 py-4 bg-white bg-opacity-95 backdrop-blur-sm border-2 border-white border-opacity-20 rounded-2xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all duration-300 shadow-lg hover:shadow-xl'
                                type="email"
                                placeholder='Nhập email của bạn'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        {/* Submit Button */}
                        <button
                            type='submit'
                            className='group relative px-8 py-4 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 overflow-hidden'
                        >
                            <span className='relative z-10 flex items-center gap-2'>
                                <span>ĐĂNG KÝ NGAY</span>
                                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                </svg>
                            </span>
                            <div className='absolute inset-0 bg-gradient-to-r from-orange-400 to-red-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300'></div>
                        </button>
                    </div>
                </form>
            ) : (
                /* Success Message */
                <div className='bg-white bg-opacity-95 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-green-200'>
                    <div className='flex items-center justify-center mb-4'>
                        <div className='w-16 h-16 bg-gradient-to-r from-green-400 to-green-500 rounded-full flex items-center justify-center'>
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                    </div>
                    <h4 className='text-xl font-bold text-gray-900 mb-2'>Đăng ký thành công!</h4>
                    <p className='text-gray-600'>Cảm ơn bạn đã đăng ký. Chúng tôi sẽ gửi thông tin cập nhật đến email của bạn.</p>
                </div>
            )}

            {/* Additional Info */}
            <div className='mt-6 text-sm text-blue-200'>
                <p>Bằng việc đăng ký, bạn đồng ý với <span className='underline hover:text-yellow-300 cursor-pointer'>điều khoản sử dụng</span> của chúng tôi.</p>
            </div>
            </div>
        </div>
    )
}

export default NewsletterBox
