import React, { useContext, useMemo, memo } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import ProductItem from "./ProductItem.jsx";

const LatestCollection = memo(() => {
  const { products, loadingProducts } = useContext(ShopContext);

  console.log('LatestCollection - products:', products);
  console.log('LatestCollection - products length:', products?.length);

  const latestProducts = useMemo(() => {
    const result = products.slice(0, 12); // Get the first 12 products for grid display
    console.log('LatestCollection - latestProducts:', result);
    return result;
  }, [products]);

  return (
    <div className="my-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            {/* Tiêu đề */}
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              Bộ Sưu Tập <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">Mới Nhất</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-orange-400 rounded mb-4"></div>
            {/* Mô tả */}
            <p className="text-sm md:text-base text-gray-600">
              Khám phá những sản phẩm thiết bị bảo hộ chất lượng cao mới nhất của chúng tôi.<br />
              Được thiết kế với công nghệ tiên tiến và đạt chuẩn quốc tế để đảm bảo an toàn tối đa.
            </p>
          </div>

          {/* View More Button - Top Right */}
          <div className="hidden md:block">
            <Link to="/collection">
              <button className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors duration-200 font-medium">
                Xem Thêm
              </button>
            </Link>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {loadingProducts ? (
            // Show skeleton loading for 12 items
            Array.from({ length: 12 }, (_, index) => (
              <div key={`skeleton-${index}`} className="group">
                <ProductItem loading={true} />
              </div>
            ))
          ) : (
            latestProducts.map((item) => (
              <div key={item._id} className="group">
                <ProductItem
                  id={item._id}
                  image={item.image}
                  name={item.name}
                  price={item.price}
                  stock={item.stock || item.totalStock}
                  stockBySize={item.stockBySize}
                  stockStatus={item.stockStatus}
                  averageRating={item.averageRating || 0}
                  totalReviews={item.totalReviews || 0}
                  onSale={item.onSale}
                  salePrice={item.salePrice}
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

        {/* View All Button - Bottom Center (Mobile) */}
        <div className="text-center mt-8 md:hidden">
          <Link to="/collection">
            <button className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200">
              Xem Tất Cả Sản Phẩm
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
});

LatestCollection.displayName = 'LatestCollection';

export default LatestCollection;
