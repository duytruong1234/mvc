import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const Hero = () => {
  const navigate = useNavigate();
  const [currentBanner, setCurrentBanner] = useState(0);

  // Banner data for carousel
  const banners = [
    {
      id: 1,
      title: "Thiết Bị Bảo Hộ Chất Lượng Cao",
      subtitle: "AN TOÀN LÀ TRÊN HẾT",
      description: "Bảo vệ sức khỏe và an toàn cho người lao động với các sản phẩm đạt chuẩn quốc tế",
      btnText: "XEM NGAY",
      image: "https://images.unsplash.com/photo-1605379399843-5870eea9b74e?w=1200&q=80",
      link: "/collection",
      gradient: "from-black/30 via-black/20 to-transparent"
    },
    {
      id: 2,
      title: "Chứng Nhận Quốc Tế",
      subtitle: "ANSI • CE • OSHA",
      description: "Các sản phẩm của chúng tôi đạt các tiêu chuẩn an toàn quốc tế hàng đầu",
      btnText: "TÌM HIỂU",
      image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1200&q=80",
      link: "/collection",
      gradient: "from-blue-900/40 via-blue-800/30 to-transparent"
    },
    {
      id: 3,
      title: "Bảo Hộ Toàn Diện",
      subtitle: "ĐẦU - MẮT - TAY - CHÂN",
      description: "Giải pháp bảo hộ toàn diện cho mọi bộ phận cơ thể",
      btnText: "KHÁM PHÁ",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=1200&q=80",
      link: "/collection",
      gradient: "from-slate-900/40 via-slate-800/30 to-transparent"
    },
    {
      id: 4,
      title: "Giải Pháp An Toàn",
      subtitle: "CHO MỌI NGÀNH NGHỀ",
      description: "Thiết bị bảo hộ chuyên nghiệp cho công nghiệp, xây dựng và sản xuất",
      btnText: "TƯ VẤN",
      image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=80",
      link: "/collection",
      gradient: "from-gray-900/40 via-gray-800/30 to-transparent"
    }
  ];

  // Auto-play slideshow
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000); // Change banner every 5 seconds

    return () => clearInterval(timer);
  }, [banners.length]);

  // Navigation functions
  const goToPrev = () => {
    setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const goToNext = () => {
    setCurrentBanner((prev) => (prev + 1) % banners.length);
  };

  const goToSlide = (index) => {
    setCurrentBanner(index);
  };

  return (
    <div className="hero-slider relative">
      <div className="relative w-full h-[420px] md:h-[480px] lg:h-[520px] rounded-2xl overflow-hidden flex items-center justify-center shadow-2xl" role="region" aria-label="Hero carousel">
        {/* Background Image */}
        <img
          className="absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-in-out"
          src={banners[currentBanner].image}
          alt={banners[currentBanner].title}
          loading="lazy"
        />

        {/* Modern Gradient Overlay - Professional */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/20 to-transparent pointer-events-none" />

        {/* Navigation Arrows */}
        <button
          onClick={goToPrev}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white p-3 rounded-full transition-all duration-300 hover:scale-110 shadow-lg"
          aria-label="Previous slide"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={goToNext}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white p-3 rounded-full transition-all duration-300 hover:scale-110 shadow-lg"
          aria-label="Next slide"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        {/* Content Container */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full px-6 max-w-6xl mx-auto">
          {/* Brand Badges */}
          <div className="flex flex-wrap gap-3 mb-6 animate-fade-in justify-center">
            <span className="bg-orange-100/95 text-orange-700 font-semibold rounded-full px-5 py-2 text-sm shadow-lg backdrop-blur-sm border border-orange-200/50">
              🛡️ BẢO HỘ LAO ĐỘNG UY TÍN
            </span>
            <span className="bg-blue-100/95 text-blue-700 font-semibold rounded-full px-5 py-2 text-sm shadow-lg backdrop-blur-sm border border-blue-200/50">
              {banners[currentBanner].subtitle}
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white drop-shadow-2xl mb-6 text-center leading-tight animate-fade-in" style={{ animationDelay: '0.2s' }}>
            {banners[currentBanner].title}
          </h1>

          {/* Subtitle Description */}
          <p className="text-white text-lg md:text-xl mb-8 text-center font-medium drop-shadow-lg max-w-4xl animate-fade-in" style={{ animationDelay: '0.4s' }}>
            {banners[currentBanner].description}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <button
              onClick={() => navigate(banners[currentBanner].link)}
              className="bg-[#189EFF] hover:bg-blue-700 text-white font-bold rounded-2xl px-8 py-4 text-lg shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center gap-3"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {banners[currentBanner].btnText}
            </button>
            <button
              onClick={() => navigate('/contact')}
              className="border-2 border-white/90 text-white font-bold rounded-2xl px-8 py-4 text-lg shadow-xl transition-all duration-300 hover:bg-white hover:text-blue-600 backdrop-blur-sm bg-white/10 flex items-center gap-3"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              LIÊN HỆ TƯ VẤN
            </button>
          </div>

          {/* Feature Icons */}
          <div className="flex flex-wrap justify-center gap-6 mt-10 animate-fade-in" style={{ animationDelay: '0.8s' }}>
            <div className="flex items-center gap-2 text-white/95 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <span className="text-sm font-medium">Miễn phí giao hàng</span>
            </div>
            <div className="flex items-center gap-2 text-white/95 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-medium">Hỗ trợ 24/7</span>
            </div>
          </div>
        </div>

        {/* Dots Indicator */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex gap-3" role="tablist" aria-label="Slide indicators">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentBanner
                  ? 'bg-white shadow-lg scale-125'
                  : 'bg-white/50 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${index + 1}`}
              aria-selected={index === currentBanner}
              role="tab"
            />
          ))}
        </div>
      </div>

      {/* Custom Animation Styles */}
      <style jsx>{`
        .animate-fade-in {
          animation: fadeIn 1s ease-out forwards;
          opacity: 0;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}

export default Hero
