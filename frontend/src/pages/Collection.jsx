import React, { useContext, useEffect, useState, useCallback, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";
import Title from "../components/Title";
import ProductItem from "../components/ProductItem";
import Skeleton from "../components/Skeleton";
import { 
  FiFilter, 
  FiChevronDown, 
  FiChevronUp, 
  FiShield, 
  FiEye, 
  FiZap, 
  FiDollarSign,
  FiX
} from "react-icons/fi";

const Collection = () => {
  const { products, search, showSearch } = useContext(ShopContext);
  const location = useLocation();
  
  console.log('Collection component - products:', products);
  console.log('Collection component - products length:', products?.length);
  
  // Debug product categories
  if (products && products.length > 0) {
    console.log('Sample product categories:');
    products.slice(0, 5).forEach((product, index) => {
      console.log(`Product ${index}: ${product.name} - Category: ${product.category}`);
    });
  }
  
  const [showFilter, setShowFilter] = useState(false);
  const [filterProducts, setFilterProducts] = useState([]);
  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 2500000 });
  const [sortType, setSortType] = useState("relavent");
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage] = useState(12); // 12 products per page
  const [isLoading, setIsLoading] = useState(false);
  
  // New filters for safety equipment
  const [safetyLevel, setSafetyLevel] = useState([]);
  const [protectionType, setProtectionType] = useState([]);

  // Collapse states for filters
  const [collapsedFilters, setCollapsedFilters] = useState({
    category: false,
    subCategory: false,
    priceRange: false,
    safetyLevel: false,
    protectionType: false,
  });

  // Calculate counts for each filter option
  const filterCounts = useMemo(() => {
    const counts = {
      category: {},
      subCategory: {},
      safetyLevel: {},
      protectionType: {},
      priceRange: {
        '0-750000': 0,
        '750000-1250000': 0,
        '1250000-2500000': 0,
        '2500000-5000000': 0,
        '5000000+': 0,
      },
    };

    products.forEach((product) => {
      // Category counts
      if (product.category) {
        counts.category[product.category] = (counts.category[product.category] || 0) + 1;
      }

      // SubCategory counts
      if (product.subCategory) {
        counts.subCategory[product.subCategory] = (counts.subCategory[product.subCategory] || 0) + 1;
      }

      // Safety Level counts
      if (product.safetyLevel) {
        counts.safetyLevel[product.safetyLevel] = (counts.safetyLevel[product.safetyLevel] || 0) + 1;
      }

      // Protection Type counts
      if (product.protectionType && Array.isArray(product.protectionType)) {
        product.protectionType.forEach((type) => {
          counts.protectionType[type] = (counts.protectionType[type] || 0) + 1;
        });
      }

      // Price Range counts
      const price = product.price;
      if (price < 750000) {
        counts.priceRange['0-750000'] += 1;
      } else if (price < 1250000) {
        counts.priceRange['750000-1250000'] += 1;
      } else if (price < 2500000) {
        counts.priceRange['1250000-2500000'] += 1;
      } else if (price < 5000000) {
        counts.priceRange['2500000-5000000'] += 1;
      } else {
        counts.priceRange['5000000+'] += 1;
      }
    });

    return counts;
  }, [products]);

  // Scroll to products section when filter changes
  const scrollToProducts = () => {
    const productsSection = document.getElementById('products-section');
    if (productsSection) {
      // Get the element's position relative to the viewport
      const elementRect = productsSection.getBoundingClientRect();
      const absoluteElementTop = elementRect.top + window.pageYOffset;
      
      // Scroll to the element with some offset for better visibility
      window.scrollTo({
        top: absoluteElementTop - 100, // 100px offset from top
        behavior: 'smooth'
      });
    }
  };

  const toggleCategory = (e) => {
    console.log('toggleCategory called with value:', e.target.value);
    console.log('Current category state:', category);
    
    if (category.includes(e.target.value)) {
      setCategory((prev) => {
        const newCategories = prev.filter((item) => item !== e.target.value);
        console.log('Removing category, new state:', newCategories);
        return newCategories;
      });
    } else {
      setCategory((prev) => {
        const newCategories = [...prev, e.target.value];
        console.log('Adding category, new state:', newCategories);
        return newCategories;
      });
    }
    // Scroll to products after filter change
    setTimeout(scrollToProducts, 100);
  };

  const toggleSubCategory = (e) => {
    if (subCategory.includes(e.target.value)) {
      setSubCategory((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setSubCategory((prev) => [...prev, e.target.value]);
    }
    // Scroll to products after filter change
    setTimeout(scrollToProducts, 100);
  };

  const toggleSafetyLevel = (e) => {
    if (safetyLevel.includes(e.target.value)) {
      setSafetyLevel((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setSafetyLevel((prev) => [...prev, e.target.value]);
    }
    // Scroll to products after filter change
    setTimeout(scrollToProducts, 100);
  };

  const toggleProtectionType = (e) => {
    if (protectionType.includes(e.target.value)) {
      setProtectionType((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setProtectionType((prev) => [...prev, e.target.value]);
    }
    // Scroll to products after filter change
    setTimeout(scrollToProducts, 100);
  };

  const toggleCollapse = (filterType) => {
    setCollapsedFilters((prev) => ({
      ...prev,
      [filterType]: !prev[filterType],
    }));
  };

  const clearAllFilters = () => {
    setCategory([]);
    setSubCategory([]);
    setSafetyLevel([]);
    setProtectionType([]);
    setPriceRange({ min: 0, max: 2500000 });
    setSortType("relavent");
    setCurrentPage(1);
    // Scroll to products after clearing filters
    setTimeout(scrollToProducts, 100);
  };

  const handlePriceRangeSelect = (min, max) => {
    if (priceRange.min === min && priceRange.max === max) {
      // If the same range is clicked, clear it (reset to default)
      setPriceRange({ min: 0, max: 2500000 });
    } else {
      // Set new range
      setPriceRange({ min, max });
    }
    // Scroll to products after filter change
    setTimeout(scrollToProducts, 100);
  };

  const applyFilter = useCallback(() => {
    setIsLoading(true);
    console.log('applyFilter called');
    console.log('Current filters - category:', category, 'subCategory:', subCategory);
    
    let productsCopy = products.slice();
    console.log('Original products count:', productsCopy.length);

    if (showSearch && search) {
      productsCopy = productsCopy.filter((item) => {
        const itemName = item.name.toLowerCase();
        const searchTerm = search.toLowerCase().trim();

        // Tách tên sản phẩm thành các từ và kiểm tra từng từ
        const nameWords = itemName.split(/\s+/);
        const searchWords = searchTerm.split(/\s+/);

        // Kiểm tra xem có từ nào trong search khớp với từ nào trong tên sản phẩm
        return searchWords.some((searchWord) =>
          nameWords.some((nameWord) => nameWord.startsWith(searchWord))
        );
      });
    }

    if (category.length > 0) {
      console.log('Filtering by category:', category);
      productsCopy = productsCopy.filter((item) => {
        const matches = category.includes(item.category);
        console.log('Product:', item.name, 'Category:', item.category, 'Matches:', matches);
        return matches;
      });
      console.log('After category filter:', productsCopy.length, 'products');
    }

    if (subCategory.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        subCategory.includes(item.subCategory)
      );
    }

    // Filter by safety level
    if (safetyLevel.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        safetyLevel.includes(item.safetyLevel)
      );
    }

    // Filter by protection type
    if (protectionType.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        item.protectionType && item.protectionType.some(type => protectionType.includes(type))
      );
    }

    // Filter by price range
    productsCopy = productsCopy.filter((item) => 
      item.price >= priceRange.min && item.price <= priceRange.max
    );

    switch (sortType) {
      case "low-high":
        productsCopy.sort((a, b) => a.price - b.price);
        break;
      case "high-low":
        productsCopy.sort((a, b) => b.price - a.price);
        break;
      default:
        break;
    }

    setFilterProducts(productsCopy);
    setCurrentPage(1); // Reset to first page when filters change
    
    // Simulate loading delay for better UX
    setTimeout(() => {
      setIsLoading(false);
    }, 300);
  }, [products, showSearch, search, category, subCategory, safetyLevel, protectionType, priceRange, sortType]);

  useEffect(() => {
    applyFilter();
  }, [category, subCategory, safetyLevel, protectionType, search, showSearch, applyFilter]);

  // Handle URL parameters for category filtering
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const categoryParam = urlParams.get('category');
    
    if (categoryParam && !category.includes(categoryParam)) {
      setCategory([categoryParam]);
      setCurrentPage(1);
    }
  }, [location.search, category]);

  // Calculate pagination
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filterProducts.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );
  const totalPages = Math.ceil(filterProducts.length / productsPerPage);

  // Change page
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  // Get page numbers array
  const getPageNumbers = () => {
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
      pageNumbers.push(i);
    }
    return pageNumbers;
  };

  // Skeleton Loader Component - REMOVED: Using centralized Skeleton component instead

  return (
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-10 pt-6 lg:pt-10 border-t bg-gradient-to-br from-gray-50 via-white to-blue-50/30 min-h-screen"
         data-filter-section>
      {/* Filter Options */}
      <div className="w-full lg:min-w-64 lg:max-w-64">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 rounded-xl shadow-sm border border-blue-100 mb-4 mx-2 lg:mx-0 hover:shadow-md transition-all duration-300">
          <p
            onClick={() => setShowFilter(!showFilter)}
            className="text-lg flex items-center cursor-pointer gap-2 font-semibold text-gray-800 hover:text-blue-600 transition-colors duration-200"
          >
            <FiFilter className="text-blue-500" />
            FILTERS
            <img
              className={`h-3 sm:hidden transition-transform duration-300 ease-in-out ${showFilter ? "rotate-180" : ""}`}
              src={assets.dropdown_icon}
              alt="Toggle filters"
            />
          </p>
        </div>
        {/* Category Filter - Safety Equipment */}
        <div
          className={`backdrop-blur-sm bg-white/80 border border-gray-200/50 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 p-3 mb-3 overflow-hidden ${
            showFilter ? "max-h-96 opacity-100" : "max-h-0 opacity-0 sm:max-h-96 sm:opacity-100"
          } sm:block`}
        >
          <div
            className="flex justify-between items-center cursor-pointer mb-3"
            onClick={() => toggleCollapse('category')}
          >
            <div className="flex items-center gap-2">
              <FiShield className="text-blue-500" />
              <p className="text-sm font-semibold text-gray-800">LOẠI THIẾT BỊ</p>
            </div>
            {collapsedFilters.category ? 
              <FiChevronDown className="text-gray-500 transition-transform duration-200" /> : 
              <FiChevronUp className="text-gray-500 transition-transform duration-200" />
            }
          </div>
          {!collapsedFilters.category && (
            <div className="space-y-2">
              {[
                { value: "head-protection", label: "Bảo hộ đầu", icon: "🪖" },
                { value: "eye-face-protection", label: "Bảo hộ mắt & mặt", icon: "🥽" },
                { value: "hand-protection", label: "Bảo hộ tay", icon: "🧤" },
                { value: "foot-protection", label: "Bảo hộ chân", icon: "👢" },
                { value: "body-protection", label: "Bảo hộ thân", icon: "🦺" },
                { value: "respiratory-protection", label: "Bảo hộ hô hấp", icon: "😷" },
                { value: "hearing-protection", label: "Bảo hộ thính giác", icon: "🎧" },
                { value: "fall-protection", label: "Chống ngã", icon: "🪢" },
              ].map(({ value, label, icon }) => {
                const count = filterCounts.category[value] || 0;
                if (count === 0) return null; // Hide if no products
                return (
                  <label key={value} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150">
                    <input
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      type="checkbox"
                      value={value}
                      checked={category.includes(value)}
                      onChange={toggleCategory}
                    />
                    <span className="text-sm text-gray-700 flex-1">{icon} {label}</span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full">({count})</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
        {/* SubCategory Filter */}
        <div
          className={`bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 p-3 mb-3 overflow-hidden ${
            showFilter ? "max-h-96 opacity-100" : "max-h-0 opacity-0 sm:max-h-96 sm:opacity-100"
          } sm:block`}
        >
          <div
            className="flex justify-between items-center cursor-pointer mb-3"
            onClick={() => toggleCollapse('subCategory')}
          >
            <div className="flex items-center gap-2">
              <FiEye className="text-green-500" />
              <p className="text-sm font-semibold text-gray-800">SẢN PHẨM CỤ THỂ</p>
            </div>
            {collapsedFilters.subCategory ? 
              <FiChevronDown className="text-gray-500 transition-transform duration-200" /> : 
              <FiChevronUp className="text-gray-500 transition-transform duration-200" />
            }
          </div>
          {!collapsedFilters.subCategory && (
            <div className="space-y-2">
              {[
                { value: "safety-helmets", label: "Mũ bảo hộ", icon: "🪖" },
                { value: "safety-glasses", label: "Kính bảo hộ", icon: "🥽" },
                { value: "work-gloves", label: "Găng tay làm việc", icon: "🧤" },
                { value: "cut-resistant", label: "Găng chống cắt", icon: "✂️" },
                { value: "steel-toe", label: "Giày mũi thép", icon: "👢" },
                { value: "safety-vests", label: "Áo phản quang", icon: "🦺" },
                { value: "dust-masks", label: "Khẩu trang", icon: "😷" },
                { value: "harnesses", label: "Dây an toàn", icon: "🪢" },
                { value: "earplugs", label: "Nút tai", icon: "🎧" },
              ].map(({ value, label, icon }) => {
                const count = filterCounts.subCategory[value] || 0;
                if (count === 0) return null; // Hide if no products
                return (
                  <label key={value} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150">
                    <input
                      className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 focus:ring-2"
                      type="checkbox"
                      value={value}
                      checked={subCategory.includes(value)}
                      onChange={toggleSubCategory}
                    />
                    <span className="text-sm text-gray-700 flex-1">{icon} {label}</span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full">({count})</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Price Range Filter */}
        <div
          className={`backdrop-blur-sm bg-white/80 border border-gray-200/50 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 p-3 mb-3 overflow-hidden ${
            showFilter ? "max-h-96 opacity-100" : "max-h-0 opacity-0 sm:max-h-96 sm:opacity-100"
          } sm:block`}
        >
          <div
            className="flex justify-between items-center cursor-pointer mb-3"
            onClick={() => toggleCollapse('priceRange')}
          >
            <div className="flex items-center gap-2">
              <FiDollarSign className="text-yellow-500" />
              <p className="text-sm font-semibold text-gray-800">PRICE RANGE</p>
            </div>
            {collapsedFilters.priceRange ? 
              <FiChevronDown className="text-gray-500 transition-transform duration-200" /> : 
              <FiChevronUp className="text-gray-500 transition-transform duration-200" />
            }
          </div>
          {!collapsedFilters.priceRange && (
            <div className="space-y-2">
              {[
                { min: 0, max: 750000, label: "Under 750.000₫", key: "0-750000" },
                { min: 750000, max: 1250000, label: "750.000₫ - 1.250.000₫", key: "750000-1250000" },
                { min: 1250000, max: 2500000, label: "1.250.000₫ - 2.500.000₫", key: "1250000-2500000" },
                { min: 2500000, max: 5000000, label: "2.500.000₫ - 5.000.000₫", key: "2500000-5000000" },
                { min: 5000000, max: 50000000, label: "Over 5.000.000₫", key: "5000000+" },
              ].map(({ min, max, label, key }) => {
                const count = filterCounts.priceRange[key] || 0;
                if (count === 0) return null; // Hide if no products
                return (
                  <label key={key} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150">
                    <input
                      className="w-4 h-4 text-yellow-600 bg-gray-100 border-gray-300 rounded focus:ring-yellow-500 focus:ring-2"
                      type="checkbox"
                      checked={priceRange.min === min && priceRange.max === max}
                      onChange={() => handlePriceRangeSelect(min, max)}
                    />
                    <span className="text-sm text-gray-700 flex-1">{label}</span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full">({count})</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Safety Level Filter */}
        <div
          className={`backdrop-blur-sm bg-white/80 border border-gray-200/50 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 p-3 mb-3 overflow-hidden ${
            showFilter ? "max-h-96 opacity-100" : "max-h-0 opacity-0 sm:max-h-96 sm:opacity-100"
          } sm:block`}
        >
          <div
            className="flex justify-between items-center cursor-pointer mb-3"
            onClick={() => toggleCollapse('safetyLevel')}
          >
            <div className="flex items-center gap-2">
              <FiZap className="text-purple-500" />
              <p className="text-sm font-semibold text-gray-800">CẤP ĐỘ AN TOÀN</p>
            </div>
            {collapsedFilters.safetyLevel ? 
              <FiChevronDown className="text-gray-500 transition-transform duration-200" /> : 
              <FiChevronUp className="text-gray-500 transition-transform duration-200" />
            }
          </div>
          {!collapsedFilters.safetyLevel && (
            <div className="space-y-2">
              {[
                { value: "basic", label: "Basic", color: "bg-gray-100 text-gray-700" },
                { value: "standard", label: "Standard", color: "bg-blue-100 text-blue-700" },
                { value: "high", label: "High", color: "bg-green-100 text-green-700" },
                { value: "premium", label: "Premium", color: "bg-purple-100 text-purple-700" },
              ].map(({ value, label, color }) => {
                const count = filterCounts.safetyLevel[value] || 0;
                if (count === 0) return null; // Hide if no products
                return (
                  <label key={value} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150">
                    <input
                      className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500 focus:ring-2"
                      type="checkbox"
                      value={value}
                      checked={safetyLevel.includes(value)}
                      onChange={toggleSafetyLevel}
                    />
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${color}`}>{label}</span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full ml-auto">({count})</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Protection Type Filter */}
        <div
          className={`backdrop-blur-sm bg-white/80 border border-gray-200/50 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 p-3 mb-3 overflow-hidden ${
            showFilter ? "max-h-96 opacity-100" : "max-h-0 opacity-0 sm:max-h-96 sm:opacity-100"
          } sm:block`}
        >
          <div
            className="flex justify-between items-center cursor-pointer mb-3"
            onClick={() => toggleCollapse('protectionType')}
          >
            <div className="flex items-center gap-2">
              <FiShield className="text-orange-500" />
              <p className="text-sm font-semibold text-gray-800">KIỂU BẢO HỘ</p>
            </div>
            {collapsedFilters.protectionType ? 
              <FiChevronDown className="text-gray-500 transition-transform duration-200" /> : 
              <FiChevronUp className="text-gray-500 transition-transform duration-200" />
            }
          </div>
          {!collapsedFilters.protectionType && (
            <div className="space-y-2">
              {[
                { value: "head", label: "Đầu", icon: "🧠" },
                { value: "eye", label: "Mắt", icon: "👁️" },
                { value: "hand", label: "Tay", icon: "✋" },
                { value: "foot", label: "Chân", icon: "🦶" },
                { value: "body", label: "Thân", icon: "👤" },
                { value: "respiratory", label: "Hô hấp", icon: "🫁" },
                { value: "hearing", label: "Thính giác", icon: "👂" },
                { value: "fall", label: "Chống ngã", icon: "🪂" },
              ].map(({ value, label, icon }) => {
                const count = filterCounts.protectionType[value] || 0;
                if (count === 0) return null; // Hide if no products
                return (
                  <label key={value} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-150">
                    <input
                      className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 focus:ring-2"
                      type="checkbox"
                      value={value}
                      checked={protectionType.includes(value)}
                      onChange={toggleProtectionType}
                    />
                    <span className="text-sm text-gray-700 flex-1">{icon} {label}</span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full">({count})</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
        
        {/* Clear All Filters Button */}
        <div className={`mt-4 ${showFilter ? "" : "hidden"} sm:block`}>
          <button
            onClick={clearAllFilters}
            className="w-full py-2.5 px-3 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-semibold rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            <FiX className="text-base" />
            Clear All Filters
          </button>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex-1 px-4 lg:px-0">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-base sm:text-2xl mb-6 gap-4">
          <Title text1={"TẤT CẢ"} text2={"BỘ SƯU TẬP"} />
          {/* Product Sort - Modern UI */}
          <div className="relative w-full sm:w-auto bg-gradient-to-r from-blue-50 to-indigo-100 border-0 rounded-2xl shadow-lg hover:shadow-xl focus-within:ring-2 focus-within:ring-blue-400 transition-all duration-200">
            <select
              onChange={(e) => setSortType(e.target.value)}
              className="appearance-none text-base px-6 py-3 pr-10 rounded-2xl cursor-pointer w-full sm:w-auto focus:outline-none font-semibold text-blue-700 bg-transparent"
              style={{ boxShadow: '0 4px 16px 0 rgba(56, 189, 248, 0.10)' }}
              value={sortType}
            >
              <option value="relavent" className="text-base">🔎 Sort by: Relevant</option>
              <option value="low-high" className="text-base">⬇️ Sort by: Low to High</option>
              <option value="high-low" className="text-base">⬆️ Sort by: High to Low</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
              <FiChevronDown className="text-blue-400 text-xl" />
            </div>
          </div>
        </div>

        {/* Map Products */}
        <div id="products-section" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4 sm:gap-6 gap-y-6 sm:gap-y-8 min-h-[400px]">
          {isLoading ? (
            // Show skeleton loaders
            Array.from({ length: 12 }, (_, index) => (
              <div key={index} className="group">
                <Skeleton variant="product-card" />
              </div>
            ))
          ) : currentProducts.length > 0 ? (
            currentProducts.map((item, index) => (
              <div key={index} className="group">
                <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 sm:hover:-translate-y-2 border border-gray-100 overflow-hidden">
                  <ProductItem
                    name={item.name}
                    id={item._id}
                    price={item.price}
                    image={item.image}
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
              </div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-12 sm:py-20 px-4">
              <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-full p-4 sm:p-6 mb-4 sm:mb-6">
                <img
                  src={assets.no_products_icon || "https://via.placeholder.com/100?text=No+Products"}
                  alt="No products found"
                  className="w-12 h-12 sm:w-16 sm:h-16 opacity-60"
                />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-700 mb-2 text-center">Không có sản phẩm phù hợp</h3>
              <p className="text-gray-500 text-center mb-4 sm:mb-6 max-w-md text-sm sm:text-base">
                Không có sản phẩm phù hợp với bộ lọc bạn chọn. Hãy thử điều chỉnh bộ lọc hoặc xóa một số bộ lọc để xem thêm sản phẩm.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg flex items-center gap-2 text-sm sm:text-base"
              >
                <FiFilter className="text-base sm:text-lg" />
                Xóa bộ lọc
              </button>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row justify-center items-center mt-8 sm:mt-12 space-y-4 sm:space-y-0 sm:space-x-2 px-4">
            {/* Previous Button */}
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-3 sm:px-4 py-2 sm:py-3 rounded-xl font-semibold transition-colors duration-200 ${
                currentPage === 1
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-200 hover:border-blue-300"
              } w-full sm:w-auto text-sm sm:text-base`}
            >
              ← Previous
            </button>

            {/* Page Numbers */}
            <div className="flex space-x-1 sm:space-x-1 overflow-x-auto">
              {getPageNumbers().map((number) => (
                <button
                  key={number}
                  onClick={() => paginate(number)}
                  className={`px-3 sm:px-4 py-2 sm:py-3 rounded-xl font-semibold transition-colors duration-200 whitespace-nowrap ${
                    currentPage === number
                      ? "bg-blue-500 text-white"
                      : "bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-200 hover:border-blue-300"
                  } text-sm sm:text-base`}
                >
                  {number}
                </button>
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-3 sm:px-4 py-2 sm:py-3 rounded-xl font-semibold transition-colors duration-200 ${
                currentPage === totalPages
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-600 border border-gray-200 hover:border-blue-300"
              } w-full sm:w-auto text-sm sm:text-base`}
            >
              Next →
            </button>
          </div>
        )}

        {/* Products count info */}
        <div className="text-center mt-4 sm:mt-6 text-sm text-gray-600 bg-gray-50 rounded-xl py-2 sm:py-3 px-4 mx-4 lg:mx-0">
          <span className="font-medium text-sm sm:text-base">
            Showing {indexOfFirstProduct + 1}-
            {Math.min(indexOfLastProduct, filterProducts.length)} of{" "}
            <span className="text-blue-600 font-semibold">{filterProducts.length}</span> products
          </span>
        </div>
      </div>
    </div>
  );
};

export default Collection;
