import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline';

const Breadcrumb = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // Define breadcrumb labels
  const breadcrumbLabels = {
    '': 'Trang chủ',
    'collection': 'Sản phẩm',
    'about': 'Giới thiệu',
    'blog': 'Blog',
    'contact': 'Liên hệ',
    'cart': 'Giỏ hàng',
    'orders': 'Đơn hàng',
    'profile': 'Hồ sơ',
    'wishlist': 'Yêu thích',
    'auth': 'Đăng nhập',
    'login': 'Đăng nhập',
    'register': 'Đăng ký',
    'forgot-password': 'Quên mật khẩu',
    'reset-password': 'Đặt lại mật khẩu',
    'product': 'Chi tiết sản phẩm',
    'my-reviews': 'Đánh giá của tôi',
    'payment-result': 'Kết quả thanh toán',
    'payment-success': 'Thanh toán thành công',
    'payment-failed': 'Thanh toán thất bại',
    'shipper-login': 'Đăng nhập shipper',
    'shipper-dashboard': 'Dashboard shipper'
  };

  // Build breadcrumb items
  const breadcrumbItems = [
    { name: 'Trang chủ', href: '/', current: pathnames.length === 0 }
  ];

  let currentPath = '';
  pathnames.forEach((pathname, index) => {
    currentPath += `/${pathname}`;
    const isLast = index === pathnames.length - 1;
    const label = breadcrumbLabels[pathname] || pathname.charAt(0).toUpperCase() + pathname.slice(1);

    breadcrumbItems.push({
      name: label,
      href: currentPath,
      current: isLast
    });
  });

  // Don't show breadcrumb on home page
  if (location.pathname === '/') {
    return null;
  }

  return (
    <nav className="flex mb-4 mt-6" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-3">
        {breadcrumbItems.map((item, index) => (
          <li key={item.href} className="inline-flex items-center">
            {index > 0 && (
              <ChevronRightIcon className="w-4 h-4 text-gray-400 mx-1" />
            )}
            {item.current ? (
              <span className="text-sm font-medium text-gray-500 md:text-base">
                {item.name}
              </span>
            ) : (
              <Link
                to={item.href}
                className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors md:text-base"
              >
                {index === 0 && <HomeIcon className="w-4 h-4 mr-1 inline" />}
                {item.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;