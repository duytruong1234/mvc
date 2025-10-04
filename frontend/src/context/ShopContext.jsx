import { createContext, useState, useMemo, useCallback, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ToastContext from "../contexts/ToastContext";

// eslint-disable-next-line react-refresh/only-export-components
export const ShopContext = createContext();

const ShopContextProvider = ({ children }) => {
  const currency = '₫';
  const delivery_fee = 25000;
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
  const toastContext = useContext(ToastContext);
  const { showSuccess, showError } = toastContext || {};
  
  console.log('ShopContext initialized with backendUrl:', backendUrl);
  
  const [cartItems, setCartItems] = useState({});
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [token, setToken] = useState('');
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  const addToCart = useCallback(async (itemId, size) => {
    console.log('=== ADD TO CART DEBUG ===');
    console.log('itemId:', itemId);
    console.log('size:', size);
    console.log('token:', token);
    console.log('backendUrl:', backendUrl);

    if (!size) {
      showError && showError('Vui lòng chọn kích cỡ sản phẩm');
      return;
    }

    if (!token) {
      console.log('No token found, redirecting to login');
      showError && showError('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng');
      navigate('/auth/login');
      return;
    }

    setCartItems(prevCartItems => {
      const cartData = structuredClone(prevCartItems);
      if (cartData[itemId]) {
        if (cartData[itemId][size]) {
          cartData[itemId][size] += 1;
        } else {
          cartData[itemId][size] = 1;
        }
      } else {
        cartData[itemId] = { [size]: 1 };
      }
      return cartData;
    });

    try {
      let userId = localStorage.getItem('userId');
      if (!userId && token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          userId = payload.userId || payload.id;
        } catch {
          // fallback: userId not found
        }
      }
      if (!userId) {
        showError('Không tìm thấy ID người dùng');
        return;
      }
      console.log('Adding to cart with token:', token);
      console.log('Request data:', { userId, itemId, size });
      console.log('Request URL:', backendUrl + '/api/cart/add');
      const response = await axios.post(backendUrl + '/api/cart/add', { userId, itemId, size }, { headers: { token } });

      console.log('Full response object:', response);
      console.log('Response status:', response.status);
      console.log('Response data:', response.data);
      console.log('Response data type:', typeof response.data);
      console.log('Response data success:', response.data?.success);

      if (response.data && response.data.success) {
        console.log('Success: showing success toast');
        showSuccess && showSuccess('Đã thêm vào giỏ hàng');
      } else {
        console.log('Failed: showing error toast, reason:', response.data?.message);
        showError && showError(response.data?.message || 'Không thể thêm vào giỏ hàng');
      }
    } catch (error) {
      console.error('Add to cart error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      showError && showError(error.response?.data?.message || 'Không thể thêm vào giỏ hàng');
    }
  }, [token, backendUrl, navigate, showError, showSuccess]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateQuantity = useCallback(async (itemId, size, quantity) => {
    let cartData = structuredClone(cartItems);
    
    cartData[itemId][size] = quantity;
    
    setCartItems(cartData);

    if (token) {
      try {
        await axios.post(backendUrl + '/api/cart/update', { itemId, size, quantity }, { headers: { token } });
      } catch (error) {
        console.error(error);
        showError && showError(error.response?.data?.message || 'Không thể cập nhật giỏ hàng');
      }
    }
  }, [cartItems, token, backendUrl, showError]);



  const getCartCount = useMemo(() => {
    let totalCount = 0;
    for (const items in cartItems) {
      for (const item in cartItems[items]) {
        try {
          if (cartItems[items][item] > 0) {
            totalCount += cartItems[items][item];
          }
        } catch {
          // Handle error silently
        }
      }
    }
    return totalCount;
  }, [cartItems]);
  
  const getCartAmount = useCallback(() => {
    let totalAmount = 0;
    for (const items in cartItems) {
      let itemInfo = products.find((product) => product._id === items);
      for (const item in cartItems[items]) {
        try {
          if (cartItems[items][item] > 0) {
            // Use sale price if product is on sale, otherwise use regular price
            const currentPrice = (itemInfo.onSale && itemInfo.salePrice && itemInfo.salePrice < itemInfo.price) 
              ? itemInfo.salePrice 
              : itemInfo.price;
            totalAmount += currentPrice * cartItems[items][item];
          }
        } catch (error) {
          console.error('Error calculating cart amount:', error);
        }
      }
    }
    return totalAmount;
  }, [cartItems, products]);
  
  const getProductData = useCallback(async () => {
    try {
      setLoadingProducts(true);
      console.log('Fetching products from:', backendUrl + '/api/product/list');
      const response = await axios.get(backendUrl + '/api/product/list');
      console.log('Product API Response:', response.data);
      console.log('Product count:', response.data?.products?.length);
      
      if (response.data.success) {
        setProducts(response.data.products);
        console.log('Products set successfully:', response.data.products.length, 'products');
      } else {
        console.log('Product API failed:', response.data.message);
        showError && showError(response.data.message);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      console.error('Error details:', error.response?.data);
      showError && showError('Không thể tải danh sách sản phẩm');
    } finally {
      setLoadingProducts(false);
    }
  }, [backendUrl, showError]);

  const getUserCart = useCallback(async (token) => {
    try {
      console.log('Fetching cart with token:', token);
      const response = await axios.post(backendUrl + '/api/cart/get', {}, { headers: { token } });
      console.log('Cart response:', response.data);
      if (response.data.success) {
        setCartItems(response.data.cartData);
      } else {
        console.error('Cart fetch failed:', response.data.message);
        // Không hiển thị toast error để tránh spam thông báo
      }
    } catch (error) {
      console.error('Cart fetch error:', error);
      // Không hiển thị toast error để tránh spam thông báo khi chưa đăng nhập
    }
  }, [backendUrl]);

  const getUserData = useCallback(async () => {
    try {
      if (!token) {
        setUserData(null);
        return;
      }

      const response = await axios.post(backendUrl + '/api/user/profile', {}, { headers: { token } });
      if (response.data.success) {
        setUserData(response.data.user);
      } else {
        console.error('Failed to fetch user data:', response.data.message);
        setUserData(null);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      setUserData(null);
    }
  }, [backendUrl, token]);

  const clearCart = useCallback(async () => {
    try {
      if (!token) {
        console.log('No token, cannot clear cart');
        return;
      }

      console.log('Clearing cart with token:', token);
      const response = await axios.post(backendUrl + '/api/cart/clear', {}, { headers: { token } });
      console.log('Clear cart response:', response.data);
      
      if (response.data.success) {
        setCartItems({});
        console.log('Cart cleared successfully');
      } else {
        console.error('Clear cart failed:', response.data.message);
      }
    } catch (error) {
      console.error('Clear cart error:', error);
    }
  }, [backendUrl, token]);

  // Function để đăng nhập và fetch cart
  const loginAndFetchCart = useCallback(async (newToken) => {
    setToken(newToken);
    localStorage.setItem('token', newToken);
    // Fetch cart và user data sau khi login thành công
    await Promise.all([
      getUserCart(newToken),
      getUserData()
    ]);
  }, [getUserCart, getUserData]);

  // Function để test backend connection
  const testBackendConnection = useCallback(async () => {
    try {
      console.log('Testing backend connection...');
      const response = await axios.get(backendUrl + '/api/test');
      console.log('Backend test response:', response.data);
      showSuccess && showSuccess(response.data.message || 'Kết nối backend thành công!');
      
      // Test product API too
      const productResponse = await axios.get(backendUrl + '/api/product/list');
      console.log('Product API test response:', productResponse.data);
      console.log('Number of products:', productResponse.data?.products?.length || 0);
      
      if (productResponse.data.success) {
        showSuccess && showSuccess(`Tìm thấy ${productResponse.data.products.length} sản phẩm`);
        // Force set products if they're not already set
        if (products.length === 0) {
          console.log('Force setting products...');
          setProducts(productResponse.data.products);
        }
      }
      
    } catch (error) {
      console.error('Backend connection failed:', error);
      showError && showError(`Kết nối backend thất bại: ${error.message}`);
    }
  }, [backendUrl, products.length, showError, showSuccess]);

  useEffect(() => {
    console.log('useEffect: calling getProductData');
    getProductData();
  }, [getProductData]);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if(!token && savedToken && savedToken.trim() !== '') {
      setToken(savedToken);
      // Fetch cart và user data cho user đã đăng nhập trước đó
      getUserCart(savedToken);
    } else if (!savedToken || savedToken.trim() === '') {
      // Xóa token rỗng khỏi localStorage và clear cart
      localStorage.removeItem('token');
      setToken('');
      setCartItems({});
    }
  }, [token, getUserCart]);

  // Fetch user data when token changes
  useEffect(() => {
    if (token) {
      getUserData();
    } else {
      setUserData(null);
    }
  }, [token, getUserData]);

  const value = useMemo(() => ({
    products,
    loadingProducts,
    currency,
    delivery_fee,
    cartItems,
    addToCart,
    updateQuantity,
    getCartCount,
    getCartAmount,
    getUserCart,
    getUserData,
    userData,
    clearCart,
    loginAndFetchCart,
    testBackendConnection,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    navigate,
    backendUrl,
    token, 
    setToken, 
    setCartItems
  }), [products, loadingProducts, cartItems, addToCart, updateQuantity, getCartCount, getCartAmount, getUserCart, getUserData, userData, clearCart, loginAndFetchCart, testBackendConnection, search, showSearch, navigate, backendUrl, token]);

  return (
    <ShopContext.Provider value={value}>
      {children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;
