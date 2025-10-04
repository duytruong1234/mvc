import React, { useState, useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import axios from 'axios'
import { toast } from 'react-toastify'

const CouponInput = ({ onCouponApplied, cartAmount, cartItems }) => {
    const [couponCode, setCouponCode] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [appliedCoupon, setAppliedCoupon] = useState(null)
    const { backendUrl, userData } = useContext(ShopContext)

    const applyCoupon = async () => {
        if (!couponCode.trim()) {
            toast.error('Vui lòng nhập mã giảm giá')
            return
        }

        setIsLoading(true)
        try {
            const response = await axios.post(
                backendUrl + '/api/coupon/apply',
                {
                    code: couponCode.trim(),
                    orderAmount: cartAmount,
                    cartItems: cartItems || [],
                    userId: userData?._id || null
                }
            )

            if (response.data.success) {
                const couponData = response.data.coupon
                setAppliedCoupon(couponData)
                onCouponApplied(couponData)
                toast.success(`Áp dụng mã giảm giá thành công! Giảm ${couponData.discountAmount.toLocaleString()}đ`)
                setCouponCode('')
            } else {
                toast.error(response.data.message)
            }
        } catch (error) {
            console.error('Apply coupon error:', error)
            toast.error('Có lỗi xảy ra khi áp dụng mã giảm giá')
        } finally {
            setIsLoading(false)
        }
    }

    const removeCoupon = () => {
        setAppliedCoupon(null)
        onCouponApplied(null)
        toast.info('Đã bỏ áp dụng mã giảm giá')
    }

    return (
        <div className="bg-gray-50 rounded-lg p-4 mt-4">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Mã giảm giá</h3>
            
            {appliedCoupon ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-semibold text-green-800">
                                Mã: {appliedCoupon.code}
                            </p>
                            <p className="text-sm text-green-600">
                                Giảm: {appliedCoupon.discountAmount.toLocaleString()}đ
                                {appliedCoupon.discountType === 'Percent' && ` (${appliedCoupon.discountValue}%)`}
                            </p>
                            {appliedCoupon.description && (
                                <p className="text-xs text-green-600 mt-1">
                                    {appliedCoupon.description}
                                </p>
                            )}
                        </div>
                        <button
                            onClick={removeCoupon}
                            className="text-red-500 hover:text-red-700 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="Nhập mã giảm giá"
                        className="flex-1 border border-gray-300 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        onKeyPress={(e) => e.key === 'Enter' && applyCoupon()}
                        disabled={isLoading}
                    />
                    <button
                        onClick={applyCoupon}
                        disabled={isLoading || !couponCode.trim()}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed min-w-[80px]"
                    >
                        {isLoading ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
                        ) : (
                            'Áp dụng'
                        )}
                    </button>
                </div>
            )}
        </div>
    )
}

export default CouponInput
