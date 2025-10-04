import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import { ShopContext } from "./ShopContext";
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';

export const WishlistContext = createContext();

const WishlistContextProvider = (props) => {
    const { backendUrl, token } = useContext(ShopContext);
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(false);

    // ===== GET WISHLIST =====
    const getWishlist = useCallback(async () => {
        try {
            console.log('📥 getWishlist called - token:', !!token);
            
            if (!token) {
                console.log('📥 No token, clearing wishlist');
                setWishlist([]);
                return;
            }

            setLoading(true);
            console.log('📥 Making API request to:', backendUrl + '/api/wishlist');
            
            const response = await axios.get(backendUrl + '/api/wishlist', {
                headers: { token }
            });

            console.log('📥 Wishlist API response:', response.data);

            if (response.data.success) {
                const wishlistProducts = response.data.wishlist?.products || [];
                console.log('📥 Raw wishlist products from API:', wishlistProducts);
                
                setWishlist(wishlistProducts);
                console.log('✅ Wishlist state updated with:', wishlistProducts);
                console.log('📊 Wishlist count:', wishlistProducts.length);
                
                // Additional validation
                const validProducts = wishlistProducts.filter(item => 
                    item.productId && (item.productId._id || item.productId)
                );
                console.log('🔍 Valid products after client-side filter:', validProducts.length);
                
            } else {
                console.error('Failed to get wishlist:', response.data.message);
                setWishlist([]);
                toast.error(response.data.message || "Không thể tải danh sách yêu thích");
            }
        } catch (error) {
            console.error('Error getting wishlist:', error);
            setWishlist([]);
            // Only show error toast if it's not a network error or 401 (unauthorized)
            if (error.response?.status !== 401) {
                toast.error("Lỗi khi tải danh sách yêu thích");
            }
        } finally {
            setLoading(false);
        }
    }, [token, backendUrl]);

    // ===== ADD TO WISHLIST =====
    const addToWishlist = useCallback(async (productId) => {
        try {
            if (!token) {
                toast.error("Vui lòng đăng nhập để sử dụng chức năng này");
                return false;
            }

            if (!productId) {
                toast.error("ID sản phẩm không hợp lệ");
                return false;
            }

            const response = await axios.post(backendUrl + '/api/wishlist/add', {
                productId
            }, {
                headers: { token }
            });

            if (response.data.success) {
                toast.success(response.data.message || "Đã thêm vào danh sách yêu thích");
                await getWishlist(); // Refresh wishlist
                return true;
            } else {
                toast.error(response.data.message || "Không thể thêm vào danh sách yêu thích");
                return false;
            }
        } catch (error) {
            console.error('Error adding to wishlist:', error);
            if (error.response?.status === 401) {
                toast.error("Phiên đăng nhập đã hết hạn");
            } else {
                toast.error("Lỗi khi thêm vào danh sách yêu thích");
            }
            return false;
        }
    }, [token, backendUrl, getWishlist]);

    // ===== REMOVE FROM WISHLIST =====
    const removeFromWishlist = useCallback(async (productId) => {
        try {
            if (!token) {
                toast.error("Vui lòng đăng nhập để sử dụng chức năng này");
                return false;
            }

            if (!productId) {
                toast.error("ID sản phẩm không hợp lệ");
                return false;
            }

            const response = await axios.post(backendUrl + '/api/wishlist/remove', {
                productId
            }, {
                headers: { token }
            });

            if (response.data.success) {
                toast.success(response.data.message || "Đã xóa khỏi danh sách yêu thích");
                await getWishlist(); // Refresh wishlist
                return true;
            } else {
                toast.error(response.data.message || "Không thể xóa khỏi danh sách yêu thích");
                return false;
            }
        } catch (error) {
            console.error('Error removing from wishlist:', error);
            if (error.response?.status === 401) {
                toast.error("Phiên đăng nhập đã hết hạn");
            } else {
                toast.error("Lỗi khi xóa khỏi danh sách yêu thích");
            }
            return false;
        }
    }, [token, backendUrl, getWishlist]);

    // ===== TOGGLE WISHLIST =====
    const toggleWishlist = useCallback(async (productId) => {
        try {
            if (!token) {
                toast.error("Vui lòng đăng nhập để sử dụng chức năng này");
                return false;
            }

            if (!productId) {
                toast.error("ID sản phẩm không hợp lệ");
                return false;
            }

            console.log('🔄 Toggling wishlist for product:', productId);
            console.log('📊 Current wishlist state before toggle:', wishlist);

            const response = await axios.post(backendUrl + '/api/wishlist/toggle', {
                productId
            }, {
                headers: { token }
            });

            console.log('📤 Toggle response:', response.data);

            if (response.data.success) {
                toast.success(response.data.message || "Đã cập nhật danh sách yêu thích");
                
                // Force refresh wishlist to ensure UI is in sync
                console.log('🔄 Refreshing wishlist after toggle...');
                await getWishlist();
                
                return response.data.isInWishlist;
            } else {
                toast.error(response.data.message || "Không thể cập nhật danh sách yêu thích");
                return null;
            }
        } catch (error) {
            console.error('Error toggling wishlist:', error);
            if (error.response?.status === 401) {
                toast.error("Phiên đăng nhập đã hết hạn");
            } else {
                toast.error("Lỗi khi cập nhật danh sách yêu thích");
            }
            return null;
        }
    }, [token, backendUrl, getWishlist, wishlist]);

    // ===== CHECK IF PRODUCT IN WISHLIST =====
    const isInWishlist = useCallback((productId) => {
        if (!productId || !wishlist || wishlist.length === 0) {
            console.log('🔍 isInWishlist - Early return false:', { productId, wishlistLength: wishlist?.length });
            return false;
        }
        
        const result = wishlist.some(item => {
            // Kiểm tra cả hai trường hợp: populate và không populate
            const itemProductId = item.productId?._id || item.productId || item._id;
            const isMatch = itemProductId?.toString() === productId.toString();
            
            if (isMatch) {
                console.log('🎯 Found match in wishlist:', { 
                    productId, 
                    itemProductId, 
                    item: item 
                });
            }
            
            return isMatch;
        });
        
        console.log('🔍 Checking if product in wishlist:', { 
            productId, 
            wishlistLength: wishlist.length, 
            result,
            wishlistItems: wishlist.map(item => ({
                id: item.productId?._id || item.productId || item._id,
                name: item.productId?.name || 'Unknown'
            }))
        });
        
        return result;
    }, [wishlist]);

    // ===== CLEAR WISHLIST =====
    const clearWishlist = useCallback(async () => {
        try {
            if (!token) {
                toast.error("Vui lòng đăng nhập để sử dụng chức năng này");
                return false;
            }

            const response = await axios.post(backendUrl + '/api/wishlist/clear', {}, {
                headers: { token }
            });

            if (response.data.success) {
                toast.success(response.data.message || "Đã xóa toàn bộ danh sách yêu thích");
                setWishlist([]);
                return true;
            } else {
                toast.error(response.data.message || "Không thể xóa danh sách yêu thích");
                return false;
            }
        } catch (error) {
            console.error('Error clearing wishlist:', error);
            if (error.response?.status === 401) {
                toast.error("Phiên đăng nhập đã hết hạn");
            } else {
                toast.error("Lỗi khi xóa danh sách yêu thích");
            }
            return false;
        }
    }, [token, backendUrl]);

    // ===== LOAD WISHLIST WHEN USER LOGS IN =====
    useEffect(() => {
        if (token) {
            getWishlist();
        } else {
            setWishlist([]);
        }
    }, [token, getWishlist]);

    // Memoize the context value to prevent unnecessary re-renders
    const value = {
        wishlist,
        loading,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
        getWishlist,
        wishlistCount: wishlist.length
    };

    return (
        <WishlistContext.Provider value={value}>
            {props.children}
        </WishlistContext.Provider>
    );
};

export default WishlistContextProvider;