import React, { useContext, memo, useState, useEffect } from "react";
import { ShopContext } from "../context/ShopContext";
import { Link } from 'react-router-dom';
import ProductItem from "./ProductItem.jsx";
import Skeleton from "./Skeleton.jsx";

import axios from 'axios';

const SaleProducts = memo(() => {
  const { backendUrl } = useContext(ShopContext);

  
  const [saleProducts, setSaleProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Flash sale countdown timer state (example: ends in 24 hours)
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 59
  });

  // Fetch sale products from backend
  useEffect(() => {
    const fetchSaleProducts = async () => {
      try {
        setLoading(true);
        console.log('Fetching sale products from:', backendUrl + '/api/product/sale');
        const response = await axios.get(backendUrl + '/api/product/sale');
        console.log('Sale products response:', response.data);
        
        if (response.data.success) {
          setSaleProducts(response.data.products || []);
        } else {
          console.error('Failed to fetch sale products:', response.data.message);
          setSaleProducts([]);
        }
      } catch (error) {
        console.error('Error fetching sale products:', error);
        setSaleProducts([]);
      } finally {
        setLoading(false);
      }
    };

    if (backendUrl) {
      fetchSaleProducts();
    }
  }, [backendUrl]);
  
  // Countdown timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prevTime => {
        let { hours, minutes, seconds } = prevTime;
        
        if (seconds > 0) {
          seconds -= 1;
        } else if (minutes > 0) {
          minutes -= 1;
          seconds = 59;
        } else if (hours > 0) {
          hours -= 1;
          minutes = 59;
          seconds = 59;
        } else {
          // Reset timer when reaches 0 (for demo purposes)
          return { hours: 23, minutes: 59, seconds: 59 };
        }
        
        return { hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Show loading state
  if (loading) {
    return (
      <div className="my-10 text-center">
        <div className="text-lg text-gray-600">Đang tải sản phẩm giảm giá...</div>
      </div>
    );
  }

  // Don't render if no sale products
  if (!saleProducts || saleProducts.length === 0) {
    return null;
  }

  return (
    <div className="flash-sale-section">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        {/* Header Section with Timer */}
        <div className="text-center mb-8">
          <div className="flex flex-col md:flex-row justify-center items-center gap-6 mb-6">
            {/* Title */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl md:text-3xl font-semibold mb-2">
                KHUYẾN MÃI <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">ĐẶC BIỆT</span>
              </h2>
              <div className="w-24 h-1 mx-auto md:mx-0 bg-gradient-to-r from-blue-500 to-orange-400 rounded"></div>
              <p className="mt-3 text-gray-600 text-base md:text-lg max-w-2xl mx-auto md:mx-0">
                Khám phá những sản phẩm bảo hộ lao động chất lượng cao với mức giá ưu đãi nhất.<br />
                <span className="text-orange-600 font-semibold">Nhanh tay sở hữu trước khi hết hàng!</span>
              </p>
            </div>

            {/* Flash Sale Timer */}
            <div className="flex-shrink-0">
              <div className="bg-white px-6 py-4 rounded-2xl shadow-xl border-2 border-blue-200">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-blue-600 font-bold text-lg">⚡ FLASH SALE</span>
                </div>
                <div className="flex items-center gap-4 text-2xl font-bold">
                  <div className="text-center">
                    <div className="text-orange-500">{String(timeLeft.hours).padStart(2, '0')}</div>
                    <div className="text-xs text-gray-500 font-medium">Giờ</div>
                  </div>
                  <span className="text-orange-500 animate-pulse">:</span>
                  <div className="text-center">
                    <div className="text-orange-500">{String(timeLeft.minutes).padStart(2, '0')}</div>
                    <div className="text-xs text-gray-500 font-medium">Phút</div>
                  </div>
                  <span className="text-orange-500 animate-pulse">:</span>
                  <div className="text-center">
                    <div className="text-orange-500">{String(timeLeft.seconds).padStart(2, '0')}</div>
                    <div className="text-xs text-gray-500 font-medium">Giây</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="mt-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {loading ? (
              // Show skeleton loading for 8 items
              Array.from({ length: 8 }, (_, index) => (
                <div key={`skeleton-${index}`} className="group">
                  <Skeleton variant="product-card" />
                </div>
              ))
            ) : (
              saleProducts.slice(0, 8).map((item) => (
                <div key={item._id} className="group">
                  <ProductItem
                    id={item._id}
                    image={item.image}
                    name={item.name}
                    price={item.originalPrice || item.price}
                    stock={item.stock || item.totalStock}
                    stockBySize={item.stockBySize}
                    stockStatus={item.stockStatus}
                    averageRating={item.averageRating || 0}
                    totalReviews={item.totalReviews || 0}
                    onSale={true}
                    salePrice={item.discountedPrice || item.salePrice}
                    discountPercentage={item.discountPercentage}
                    isFlashSale={item.isFlashSale}
                    protectionType={item.protectionType}
                    safetyLevel={item.safetyLevel}
                    material={item.material}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

SaleProducts.displayName = 'SaleProducts';

export default SaleProducts;