import React, { useState, useEffect } from 'react';
import './SafetyEquipmentBanner.css';

const SafetyEquipmentBanner = ({ isVisible, onClose }) => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShowBanner(true);
    }
  }, [isVisible]);

  const handleClose = () => {
    setShowBanner(false);
    if (onClose) onClose();
  };

  const handleBuyNow = () => {
    // Navigate to safety equipment category
    window.location.href = '/category/safety-equipment';
  };

  if (!showBanner) return null;

  return (
    <div className="banner-overlay">
      <div className="safety-banner-popup">
        {/* Close button */}
        <button className="close-btn" onClick={handleClose}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5L15 15" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>

        {/* Top label */}
        <div className="top-label">
          <span className="deal-label">DEAL ĐẶC BIỆT HÔM NAY</span>
          <div className="safety-badge">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 1L10.5 6H15.5L11.5 9.5L13 15L8 11.5L3 15L4.5 9.5L0.5 6H5.5L8 1Z" fill="white"/>
            </svg>
            AN TOÀN MỖI NGÀY
          </div>
        </div>

        {/* Main title */}
        <div className="main-title">
          <h1>BẢO HỘ LAO ĐỘNG</h1>
          <h2>GIẢM SỐC</h2>
          <div className="title-glow"></div>
        </div>

        {/* Product showcase */}
        <div className="product-showcase">
          <div className="product-grid">
            {/* Safety Helmet */}
            <div className="product-item helmet">
              <div className="product-icon">🪖</div>
              <span>Mũ Bảo Hộ</span>
            </div>
            
            {/* N95 Mask */}
            <div className="product-item mask">
              <div className="product-icon">😷</div>
              <span>Khẩu Trang N95</span>
            </div>
            
            {/* Safety Shoes */}
            <div className="product-item shoes">
              <div className="product-icon">👢</div>
              <span>Giày Bảo Hộ</span>
            </div>
            
            {/* Safety Gloves */}
            <div className="product-item gloves">
              <div className="product-icon">🧤</div>
              <span>Găng Tay</span>
            </div>
            
            {/* Safety Glasses */}
            <div className="product-item glasses">
              <div className="product-icon">🥽</div>
              <span>Kính Bảo Hộ</span>
            </div>
            
            {/* Work Uniform */}
            <div className="product-item uniform">
              <div className="product-icon">👷</div>
              <span>Quần Áo BH</span>
            </div>
          </div>

          {/* Safety shield background */}
          <div className="shield-bg">
            <svg width="120" height="140" viewBox="0 0 120 140" fill="none">
              <path d="M60 10L100 30V80C100 100 80 130 60 130C40 130 20 100 20 80V30L60 10Z" 
                    fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" strokeWidth="2"/>
              <path d="M45 65L55 75L75 55" stroke="rgba(255,255,255,0.5)" strokeWidth="3" 
                    strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        {/* Offer stickers */}
        <div className="offer-stickers">
          <div className="sticker buy-one-get-one">
            <div className="sticker-content">
              <span className="sticker-main">MUA 1</span>
              <span className="sticker-sub">TẶNG 1</span>
            </div>
          </div>
          
          <div className="sticker discount">
            <div className="sticker-content">
              <span className="sticker-main">GIẢM ĐẾN</span>
              <span className="sticker-sub">30%</span>
            </div>
          </div>
          
          <div className="sticker fast-delivery">
            <div className="sticker-content">
              <span className="sticker-main">GIAO NHANH</span>
              <span className="sticker-sub">2H</span>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <button className="cta-button" onClick={handleBuyNow}>
          <span className="cta-text">MUA NGAY</span>
          <div className="cta-glow"></div>
          <svg className="cta-arrow" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M7 3L14 10L7 17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        {/* Decorative elements */}
        <div className="decorative-elements">
          <div className="sparkle sparkle-1">✨</div>
          <div className="sparkle sparkle-2">⭐</div>
          <div className="sparkle sparkle-3">✨</div>
          <div className="safety-icon safety-icon-1">🛡️</div>
          <div className="safety-icon safety-icon-2">✅</div>
        </div>
      </div>
    </div>
  );
};

export default SafetyEquipmentBanner;
