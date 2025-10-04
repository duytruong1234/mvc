import { createContext, useContext, useState, useEffect } from 'react';

const CurrencyContext = createContext();

// Tỷ giá USD to VND (có thể cập nhật từ API thực tế)
const EXCHANGE_RATE = 24000; // 1 USD = 24,000 VND

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem('admin-currency') || 'VND';
  });

  useEffect(() => {
    localStorage.setItem('admin-currency', currency);
  }, [currency]);

  const toggleCurrency = () => {
    setCurrency(prev => prev === 'VND' ? 'USD' : 'VND');
  };

  const changeCurrency = (curr) => {
    setCurrency(curr);
  };

  // Convert price based on current currency
  const convertPrice = (priceInVND) => {
    if (currency === 'USD') {
      return priceInVND / EXCHANGE_RATE;
    }
    return priceInVND;
  };

  // Format price with currency symbol
  const formatPrice = (priceInVND) => {
    const convertedPrice = convertPrice(priceInVND);
    
    if (currency === 'USD') {
      return `$${convertedPrice.toFixed(2)}`;
    }
    return `${convertedPrice.toLocaleString('vi-VN')}₫`;
  };

  // Get currency symbol
  const getCurrencySymbol = () => {
    return currency === 'USD' ? '$' : '₫';
  };

  const value = {
    currency,
    setCurrency,
    toggleCurrency,
    changeCurrency,
    convertPrice,
    formatPrice,
    getCurrencySymbol,
    exchangeRate: EXCHANGE_RATE,
    isVND: currency === 'VND',
    isUSD: currency === 'USD'
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

export default CurrencyContext;