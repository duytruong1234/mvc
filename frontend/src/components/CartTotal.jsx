import React, { useContext, useState, useEffect } from 'react'
import { ShopContext } from '../context/ShopContext'
import { useCurrency } from '../context/CurrencyContext'
import { useTranslation } from '../hooks/useTranslation'
import Title from './Title'

const CartTotal = ({ appliedCoupon = null }) => {
    const {delivery_fee, getCartAmount} = useContext(ShopContext);
    const { formatPrice } = useCurrency();
    const { t } = useTranslation();
    const [cartAmount, setCartAmount] = useState(0);

    useEffect(() => {
        const fetchCartAmount = async () => {
            const amount = await getCartAmount();
            setCartAmount(amount);
        };
        fetchCartAmount();
    }, [getCartAmount]);

    // Calculate total discount
    const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
    const totalDiscount = couponDiscount;
    
    // Check if free shipping applies
    const hasFreeShipping = appliedCoupon && appliedCoupon.discountType === 'FreeShipping';
    const finalShippingFee = hasFreeShipping ? 0 : delivery_fee;
    
    // Calculate final total
    const subtotalAfterDiscount = Math.max(0, cartAmount - totalDiscount);
    const finalTotal = cartAmount === 0 ? 0 : subtotalAfterDiscount + finalShippingFee;

  return (
    <div className='w-full'>
        <div className='text-base'>
            <Title text1={'GIỎ'} text2={'HÀNG'} />
        </div>

        <div className='flex flex-col gap-2 mt-2 text-sm'>
            <div className='flex justify-between'>
                <p>{t('cart.subtotal')}</p>
                <p>{formatPrice(cartAmount)}</p>
            </div>
            
            {/* Show applied discounts */}
            {appliedCoupon && (
                <div className='flex justify-between text-green-600'>
                    <p>{t('cart.couponCode')} ({appliedCoupon.code})</p>
                    <p>-{formatPrice(appliedCoupon.discountAmount)}</p>
                </div>
            )}
            
            <hr />
            
            <div className='flex justify-between'>
                <p>{t('cart.shipping')}</p>
                <p className={hasFreeShipping ? 'line-through text-gray-400' : ''}>
                    {formatPrice(delivery_fee)}
                </p>
            </div>
            
            {hasFreeShipping && (
                <div className='flex justify-between text-green-600'>
                    <p>{t('payment.freeShipping')}</p>
                    <p>-{formatPrice(delivery_fee)}</p>
                </div>
            )}
            
            <hr />
            
            <div className='flex justify-between'>
                <b>{t('cart.total')}</b>
                <b>{formatPrice(finalTotal)}</b>
            </div>
            
            {totalDiscount > 0 && (
                <div className='flex justify-between text-green-600 text-xs'>
                    <span>{t('cart.discount')}</span>
                    <span>{formatPrice(totalDiscount + (hasFreeShipping ? delivery_fee : 0))}</span>
                </div>
            )}
        </div>

    </div>
  )
}

export default CartTotal
