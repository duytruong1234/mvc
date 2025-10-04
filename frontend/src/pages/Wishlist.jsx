import React, { useContext, useEffect } from 'react';
import { WishlistContext } from '../context/WishlistContext';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title';
import ProductItem from '../components/ProductItem';

const Wishlist = () => {
    const { wishlist, loading, clearWishlist, wishlistCount, getWishlist } = useContext(WishlistContext);
    const { navigate } = useContext(ShopContext);

    // Force refresh wishlist when component mounts
    useEffect(() => {
        console.log('🛍️ Wishlist Component mounted - forcing refresh');
        getWishlist();
    }, [getWishlist]);

    // Debug log
    useEffect(() => {
        console.log('🛍️ Wishlist Component - Data updated:', {
            wishlist,
            wishlistCount,
            loading,
            wishlistStructure: wishlist?.map(item => ({
                id: item.productId?._id || item.productId || item._id,
                name: item.productId?.name || 'Unknown',
                hasProduct: !!item.productId,
                productData: item.productId
            })) || []
        });
    }, [wishlist, wishlistCount, loading]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="text-center mb-12">
                    <Title text1={'SẢN PHẨM'} text2={'YÊU THÍCH'} />
                    <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
                        Danh sách những sản phẩm bạn đã yêu thích để dễ dàng theo dõi và mua sắm
                    </p>
                </div>

                {/* Stats and Actions */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                                </svg>
                            </div>
                            <div>
                                <p className="text-lg font-semibold text-gray-900">
                                    {wishlistCount} sản phẩm yêu thích
                                </p>
                                <p className="text-sm text-gray-600">
                                    Quản lý danh sách của bạn
                                </p>
                            </div>
                        </div>
                        
                        {wishlistCount > 0 && (
                            <button
                                onClick={clearWishlist}
                                className="inline-flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-all duration-200 transform hover:scale-105 shadow-sm hover:shadow-md"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Xóa tất cả
                            </button>
                        )}
                    </div>
                </div>

            {/* Wishlist Content */}
            {wishlistCount === 0 ? (
                // Empty State
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="w-24 h-24 bg-gradient-to-br from-red-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg
                            className="w-12 h-12 text-red-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                            />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                        Danh sách yêu thích trống
                    </h3>
                    <p className="text-gray-600 text-center mb-8 max-w-md mx-auto leading-relaxed">
                        Bạn chưa có sản phẩm nào trong danh sách yêu thích. 
                        Hãy khám phá và thêm những sản phẩm bạn quan tâm!
                    </p>
                    <button
                        onClick={() => navigate('/collection')}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg font-medium"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        Khám phá sản phẩm
                    </button>
                </div>
            ) : (
                // Wishlist Items
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 gap-y-6 sm:gap-y-8">
                        {wishlist.map((item, index) => {
                            // Đảm bảo có productId và thông tin sản phẩm
                            const product = item.productId;
                            if (!product || !product._id) {
                                console.warn('Product data missing for wishlist item:', item);
                                return null;
                            }
                            
                            return (
                                <div key={product._id || index} className="group">
                                    <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 sm:hover:-translate-y-2 border border-gray-100 overflow-hidden">
                                        <ProductItem
                                            id={product._id}
                                            name={product.name}
                                            price={product.price}
                                            image={product.image}
                                            stock={product.stock}
                                            stockBySize={product.stockBySize}
                                            averageRating={product.averageRating || 0}
                                            totalReviews={product.totalReviews || 0}
                                            onSale={product.onSale}
                                            salePrice={product.salePrice}
                                            discountPercentage={product.discountPercentage}
                                            isFlashSale={product.isFlashSale}
                                            protectionType={product.protectionType}
                                            safetyLevel={product.safetyLevel}
                                            material={product.material}
                                            showWishlistButton={false} // Ẩn nút wishlist trong trang wishlist
                                        />
                                    </div>
                                    
                                    {/* Added Date */}
                                    <div className="mt-3 text-xs text-gray-500 text-center bg-gray-50 rounded-lg px-3 py-2">
                                        Thêm ngày: {new Date(item.addedAt).toLocaleDateString('vi-VN')}
                                    </div>
                                </div>
                            );
                        }).filter(Boolean)}
                    </div>
                </div>
            )}

            {/* Continue Shopping */}
            {wishlistCount > 0 && (
                <div className="text-center mt-8">
                    <button
                        onClick={() => navigate('/collection')}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 px-8 py-3 rounded-lg hover:from-gray-200 hover:to-gray-300 transition-all duration-200 transform hover:scale-105 shadow-sm hover:shadow-md font-medium"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        Tiếp tục mua sắm
                    </button>
                </div>
            )}
        </div>
    </div>
    );
};

export default Wishlist;
