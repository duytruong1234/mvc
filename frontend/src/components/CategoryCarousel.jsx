import React, { useState, useRef, useEffect } from 'react';
import m from '../assets/m.jpg'
import n from '../assets/n.webp'
import o from '../assets/o.webp'
import t from '../assets/t.jpg'
import b from '../assets/b.jpg'
import x from '../assets/x.jpg'

const CategoryCarousel = ({ onCategoryClick, onViewAllClick }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(6);
  const carouselRef = useRef(null);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  // Category data with Vietnamese safety equipment categories
  const categories = [
    {
      id: 'head-protection',
      name: 'Mũ Bảo Hộ',
      description: 'Mũ bảo hộ chống va đập, mũ hăn, mũ an toàn',
      icon: '⛑️',
      image: n,
      count: 5,
      color: 'bg-blue-50',
      hoverColor: 'hover:bg-blue-100'
    },
    {
      id: 'hand-protection',
      name: 'Găng Tay',
      description: 'Găng tay chống cắt, găng tay cách điện, găng tay hóa chất',
      icon: '🧤',
      image: m,
      count: 30,
      color: 'bg-green-50',
      hoverColor: 'hover:bg-green-100'
    },
    {
      id: 'body-protection',
      name: 'Quần Áo Bảo Hộ',
      description: 'Áo khoác, quần bảo hộ, áo phao, trang phục chuyên dụng',
      icon: '🦺',
      image: o,
      count: 5,
      color: 'bg-yellow-50',
      hoverColor: 'hover:bg-yellow-100'
    },
    {
      id: 'eye-face-protection',
      name: 'Kính An Toàn',
      description: 'Kính chống tia UV, kính hàn, kính chống va đập',
      icon: '🥽',
      image: t,
      count: 5,
      color: 'bg-purple-50',
      hoverColor: 'hover:bg-purple-100'
    },
    {
      id: 'foot-protection',
      name: 'Giày Bảo Hộ',
      description: 'Giày chống đâm thủng, giày cách điện, giày an toàn',
      icon: '🥾',
      image: b,
      count: 5,
      color: 'bg-orange-50',
      hoverColor: 'hover:bg-orange-100'
    },
    {
      id: 'respiratory-protection',
      name: 'Mặt Nạ & Khẩu Trang',
      description: 'Mặt nạ phòng độc, khẩu trang N95, mặt nạ hàn',
      icon: '😷',
      image: x,
      count: 6,
      color: 'bg-red-50',
      hoverColor: 'hover:bg-red-100'
    }
  ];

  // Responsive items per view
  useEffect(() => {
    const updateItemsPerView = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setItemsPerView(2); // Mobile: 2 items
      } else if (width < 768) {
        setItemsPerView(3); // Tablet: 3 items  
      } else if (width < 1024) {
        setItemsPerView(4); // Small desktop: 4 items
      } else {
        setItemsPerView(6); // Large desktop: 6 items
      }
    };

    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView);
    return () => window.removeEventListener('resize', updateItemsPerView);
  }, []);

  const maxIndex = Math.max(0, categories.length - itemsPerView);

  const nextSlide = () => {
    setCurrentIndex(prev => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => Math.max(prev - 1, 0));
  };

  // Touch handlers for mobile swipe
  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && currentIndex < maxIndex) {
      nextSlide();
    }
    if (isRightSwipe && currentIndex > 0) {
      prevSlide();
    }
  };

  const handleCategoryClick = (category) => {
    if (onCategoryClick) {
      onCategoryClick(category.id);
    }
  };

  return (
    <div className="py-8 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">
            Danh Mục <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">Sản Phẩm</span>
          </h2>
          <div className="w-24 h-1 mx-auto bg-gradient-to-r from-blue-500 to-orange-400 rounded mb-4"></div>
          <p className="text-sm sm:text-lg text-gray-600 max-w-2xl mx-auto px-2">
            Khám phá các loại thiết bị bảo hộ chất lượng cao cho mọi nhu cầu an toàn lao động
          </p>
        </div>

        {/* Carousel Container */}
        <div className="relative">
          {/* Navigation Arrows */}
          {currentIndex > 0 && (
            <button
              onClick={prevSlide}
              className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-3 hover:bg-gray-50 transition-colors duration-200"
              style={{ marginLeft: '-20px' }}
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}

          {currentIndex < maxIndex && (
            <button
              onClick={nextSlide}
              className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-3 hover:bg-gray-50 transition-colors duration-200"
              style={{ marginRight: '-20px' }}
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}

          {/* Categories Grid */}
          <div 
            ref={carouselRef}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6 touch-pan-x overflow-hidden"
            style={{
              transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
              transition: 'transform 0.3s ease-in-out'
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {categories.map((category) => (
              <div
                key={category.id}
                onClick={() => handleCategoryClick(category)}
                className={`relative group cursor-pointer ${category.color} ${category.hoverColor} rounded-2xl p-4 sm:p-6 text-center transition-all duration-300 transform hover:scale-105 hover:shadow-lg`}
              >
                {/* Category Image/Icon */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4 rounded-full bg-white shadow-md flex items-center justify-center overflow-hidden">
                  {category.image ? (
                    <img 
                      src={category.image} 
                      alt={category.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <span className="text-3xl">{category.icon}</span>
                  )}
                </div>

                {/* Category Name */}
                <h3 className="font-bold text-gray-900 mb-1 sm:mb-2 text-xs sm:text-sm md:text-base">
                  {category.name}
                </h3>

                {/* Category Description */}
                <p className="text-xs sm:text-xs text-gray-600 leading-relaxed hidden sm:block">
                  {category.description}
                </p>

                {/* Hover Effect Overlay */}
                <div className="absolute inset-0 bg-blue-600 bg-opacity-0 group-hover:bg-opacity-10 rounded-2xl transition-all duration-300"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Pagination Dots */}
        {maxIndex > 0 && (
          <div className="flex justify-center mt-8 space-x-2">
            {Array.from({ length: maxIndex + 1 }, (_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                  currentIndex === index ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        )}

        {/* View All Categories Button */}
        <div className="text-center mt-8 sm:mt-12">
          <button
            onClick={onViewAllClick}
            className="inline-flex items-center px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white font-semibold text-sm sm:text-base rounded-full hover:bg-blue-700 transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            Xem Tất Cả Danh Mục
            <svg className="ml-2 w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
          
     
        </div>
      </div>
    </div>
  );
};

export default CategoryCarousel;