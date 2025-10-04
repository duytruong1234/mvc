import React, { useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';

const CurrencySelector = () => {
  const { currency, changeCurrency } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex items-center gap-3">
      {/* Currency Selector */}
      <div className="relative">
        <select
          value={currency}
          onChange={(e) => changeCurrency(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          className="bg-white border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:border-blue-500 appearance-none pr-8 shadow-sm"
        >
          <option value="VND">₫ VND</option>
          <option value="USD">$ USD</option>
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
          <svg className={`w-4 h-4 transition-colors duration-150 ${isOpen ? 'text-blue-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default CurrencySelector;