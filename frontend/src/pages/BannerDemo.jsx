import React, { useState, useEffect } from 'react';
import SafetyEquipmentBanner from '../components/SafetyEquipmentBanner';

const BannerDemo = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Auto show banner after 2 seconds for demo
    const timer = setTimeout(() => {
      setShowBanner(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const handleCloseBanner = () => {
    setShowBanner(false);
  };

  const handleShowBanner = () => {
    setShowBanner(true);
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
      padding: '50px 20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '30px'
    }}>
      <div style={{
        textAlign: 'center',
        maxWidth: '600px'
      }}>
        <h1 style={{
          fontSize: '36px',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '20px'
        }}>
          Demo Banner Quảng Cáo
        </h1>
        <p style={{
          fontSize: '18px',
          color: '#6b7280',
          marginBottom: '30px',
          lineHeight: '1.6'
        }}>
          Banner popup thiết bị bảo hộ lao động theo phong cách e-commerce Việt Nam
        </p>
        
        <button
          onClick={handleShowBanner}
          style={{
            background: 'linear-gradient(45deg, #3b82f6, #1e40af)',
            color: 'white',
            border: 'none',
            padding: '15px 30px',
            fontSize: '16px',
            fontWeight: '600',
            borderRadius: '12px',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
            transition: 'all 0.3s ease'
          }}
          onMouseOver={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 6px 20px rgba(59, 130, 246, 0.4)';
          }}
          onMouseOut={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 15px rgba(59, 130, 246, 0.3)';
          }}
        >
          Hiển thị Banner
        </button>
      </div>

      <div style={{
        background: 'white',
        padding: '30px',
        borderRadius: '15px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
        maxWidth: '800px',
        width: '100%'
      }}>
        <h2 style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: '#1f2937',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          Tính năng Banner
        </h2>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px'
        }}>
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{
              fontSize: '40px',
              marginBottom: '15px'
            }}>🎨</div>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '10px'
            }}>Thiết kế E-commerce VN</h3>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              lineHeight: '1.5'
            }}>
              Phong cách Tiki, Shopee với màu sắc tươi sáng và hiệu ứng bắt mắt
            </p>
          </div>
          
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{
              fontSize: '40px',
              marginBottom: '15px'
            }}>🛡️</div>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '10px'
            }}>Chủ đề Bảo hộ lao động</h3>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              lineHeight: '1.5'
            }}>
              Tập trung vào thiết bị an toàn với màu xanh dương chủ đạo
            </p>
          </div>
          
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{
              fontSize: '40px',
              marginBottom: '15px'
            }}>⚡</div>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '10px'
            }}>Hiệu ứng động</h3>
            <p style={{
              fontSize: '14px',
              color: '6b7280',
              lineHeight: '1.5'
            }}>
              Animation, glow effects và các sticker ưu đãi nổi bật
            </p>
          </div>
        </div>
      </div>

      {/* Safety Equipment Banner */}
      <SafetyEquipmentBanner 
        isVisible={showBanner} 
        onClose={handleCloseBanner}
      />
    </div>
  );
};

export default BannerDemo;
