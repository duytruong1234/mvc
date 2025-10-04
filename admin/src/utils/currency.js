/**
 * Format currency to Vietnamese Dong (VND)
 * @param {number} amount - The amount to format
 * @returns {string} - Formatted currency string
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
};

/**
 * Format currency to Vietnamese Dong without decimals
 * @param {number} amount - The amount to format
 * @returns {string} - Formatted currency string without decimals
 */
export const formatCurrencyCompact = (amount) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

/**
 * Format number with Vietnamese locale
 * @param {number} amount - The amount to format
 * @returns {string} - Formatted number string
 */
export const formatNumber = (amount) => {
  return new Intl.NumberFormat('vi-VN').format(amount);
};
