import React, { useContext, useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import SearchBar from '../components/SearchBar';
import SafetyEquipmentBanner from '../components/SafetyEquipmentBanner';
import Breadcrumb from '../components/Breadcrumb';
import { ShopContext } from '../context/ShopContext';

const MainLayout = () => {
  const { token, userData } = useContext(ShopContext);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if banner was dismissed
    const bannerDismissed = localStorage.getItem('safetyBannerDismissed');
    
    // Show banner if user is logged in and banner hasn't been dismissed
    if (token && userData && !bannerDismissed) {
      // Small delay to ensure page is loaded
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [token, userData]);

  const handleCloseBanner = () => {
    setShowBanner(false);
    localStorage.setItem('safetyBannerDismissed', 'true');
  };

  return (
    <div className="app-container">
      <Navbar />
      <SearchBar />
      <div className="content-container px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]">
        <Breadcrumb />
        <Outlet />
      </div>
      <Footer />
      <Chatbot />
      <SafetyEquipmentBanner 
        isVisible={showBanner} 
        onClose={handleCloseBanner}
      />
    </div>
  );
};

export default MainLayout;
