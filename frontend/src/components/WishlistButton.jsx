import React, { useContext, useEffect } from 'react';
import { WishlistContext } from '../context/WishlistContext';

const WishlistButton = ({ productId, className = '', size = 'md' }) => {
    const { isInWishlist, toggleWishlist, wishlist } = useContext(WishlistContext);
    
    const inWishlist = isInWishlist(productId);
    
    // Log for debugging
    useEffect(() => {
        console.log('❤️ WishlistButton mounted/updated:', {
            productId,
            inWishlist,
            wishlistCount: wishlist?.length || 0,
            wishlistData: wishlist?.map(item => ({
                id: item.productId?._id || item.productId || item._id,
                name: item.productId?.name || 'Unknown'
            })) || []
        });
    }, [productId, inWishlist, wishlist]);
    
    const handleClick = (e) => {
        e.stopPropagation(); // Ngăn event bubble up đến parent elements
        e.preventDefault(); // Ngăn default browser behavior
        
        console.log('❤️ WishlistButton clicked:', {
            productId,
            currentState: inWishlist,
            action: inWishlist ? 'remove' : 'add'
        });
        
        toggleWishlist(productId);
    };

    // Size configurations
    const sizeConfig = {
        sm: {
            container: 'w-8 h-8',
            icon: 'w-4 h-4'
        },
        md: {
            container: 'w-10 h-10',
            icon: 'w-5 h-5'
        },
        lg: {
            container: 'w-12 h-12',
            icon: 'w-6 h-6'
        }
    };

    const config = sizeConfig[size] || sizeConfig.md;

    return (
        <button
            onClick={handleClick}
            className={`
                ${config.container}
                flex items-center justify-center
                rounded-full
                border-2
                bg-white
                hover:scale-110 hover:shadow-lg hover:shadow-red-500/30
                active:scale-95
                transition-all duration-200
                shadow-sm
                ${inWishlist 
                    ? 'border-red-500 bg-red-50' 
                    : 'border-gray-300 hover:border-red-400 hover:bg-red-50 group-hover:animate-pulse'
                }
                ${className}
            `}
            title={inWishlist ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích'}
        >
            <svg
                className={`
                    ${config.icon}
                    transition-colors duration-200
                    ${inWishlist ? 'text-red-500' : 'text-gray-600'}
                `}
                fill={inWishlist ? 'currentColor' : 'none'}
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={inWishlist ? 0 : 2}
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
            </svg>
        </button>
    );
};

export default WishlistButton;
