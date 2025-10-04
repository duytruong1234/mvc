// Placeholder SVG for missing product images
export const PlaceholderImage = () => (
  <svg 
    className="w-full h-full object-cover"
    viewBox="0 0 100 100" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="100" height="100" fill="#f3f4f6"/>
    <rect x="25" y="25" width="50" height="50" rx="4" fill="#d1d5db"/>
    <circle cx="35" cy="35" r="3" fill="#9ca3af"/>
    <path d="M25 65L35 55L45 65L55 50L75 70V25H25V65Z" fill="#9ca3af"/>
    <text x="50" y="85" textAnchor="middle" fontSize="6" fill="#6b7280">No Image</text>
  </svg>
);

// Safe image component with fallback
export const SafeImage = ({ src, alt, className, fallbackSrc }) => {
  const handleImageError = (e) => {
    if (fallbackSrc) {
      e.target.src = fallbackSrc;
    } else {
      // Replace with placeholder
      e.target.style.display = 'none';
      const nextElement = e.target.nextSibling;
      if (nextElement) {
        nextElement.style.display = 'block';
      }
    }
  };

  return (
    <div className="relative">
      <img
        src={src}
        alt={alt}
        className={className}
        onError={handleImageError}
      />
      <div 
        className={`${className} absolute inset-0 bg-gray-100 flex items-center justify-center`}
        style={{ display: 'none' }}
      >
        <PlaceholderImage />
      </div>
    </div>
  );
};
