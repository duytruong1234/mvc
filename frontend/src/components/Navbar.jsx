import { useState, useContext, memo, useCallback } from "react";
import { NavLink, Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { WishlistContext } from "../context/WishlistContext";
import { useTranslation } from "../hooks/useTranslation";
import CurrencySelector from "./CurrencySelector";

const Navbar = memo(() => {
  const [visible, setVisible] = useState(false);
  const { getCartCount, setShowSearch, navigate, token, setToken, setCartItems, userData } = useContext(ShopContext);
  const { wishlist } = useContext(WishlistContext);
  const { t } = useTranslation();

  const toggleVisible = useCallback(() => {
    console.log('Menu toggle clicked'); // Debug log
    setVisible(prev => !prev);
  }, []);

  const handleSearchClick = useCallback(() => {
    console.log('Search clicked'); // Debug log
    setShowSearch(true);
  }, [setShowSearch]);

  const closeMenu = useCallback(() => {
    setVisible(false);
  }, []);
  const Logout = useCallback(() => {
    console.log('Logout clicked'); // Debug log
    setToken('');
    navigate('/auth/login');
    localStorage.removeItem('token');
    setCartItems({});
  }, [setToken, setCartItems, navigate]);  return (
    <div className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200/50">
      <div className="flex items-center justify-between py-4 font-medium px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]">
      <Link to="/home">
        <div className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:rotate-3 group-hover:brightness-110 transition-all duration-300 group-hover:scale-105">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">SafetyPro</span>
            <span className="text-xs text-gray-500 font-medium">Thiết bị bảo hộ</span>
          </div>
        </div>
      </Link>
      <ul className="hidden sm:flex gap-8 text-sm text-gray-700">
        <NavLink to="/home" className="relative flex flex-col items-center gap-1 group py-2 px-3 rounded-lg hover:bg-blue-50 transition-all duration-150">
          <p className="font-medium group-hover:text-blue-600 group-hover:drop-shadow-sm transition-all duration-150">{t('nav.home')}</p>
          <hr className="w-0 group-hover:w-3/4 border-none h-[2px] bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-150 rounded-full" />
        </NavLink>

        <NavLink to="/collection" className="relative flex flex-col items-center gap-1 group py-2 px-3 rounded-lg hover:bg-blue-50 transition-all duration-150">
          <p className="font-medium group-hover:text-blue-600 group-hover:drop-shadow-sm transition-all duration-150">{t('nav.products')}</p>
          <hr className="w-0 group-hover:w-3/4 border-none h-[2px] bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-150 rounded-full" />
        </NavLink>

        <NavLink to="/about" className="relative flex flex-col items-center gap-1 group py-2 px-3 rounded-lg hover:bg-blue-50 transition-all duration-150">
          <p className="font-medium group-hover:text-blue-600 group-hover:drop-shadow-sm transition-all duration-150">{t('nav.about')}</p>
          <hr className="w-0 group-hover:w-3/4 border-none h-[2px] bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-150 rounded-full" />
        </NavLink>

        <NavLink to="/blog" className="relative flex flex-col items-center gap-1 group py-2 px-3 rounded-lg hover:bg-blue-50 transition-all duration-150">
          <p className="font-medium group-hover:text-blue-600 group-hover:drop-shadow-sm transition-all duration-150">{t('nav.blog')}</p>
          <hr className="w-0 group-hover:w-3/4 border-none h-[2px] bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-150 rounded-full" />
        </NavLink>

        <NavLink to="/contact" className="relative flex flex-col items-center gap-1 group py-2 px-3 rounded-lg hover:bg-blue-50 transition-all duration-150">
          <p className="font-medium group-hover:text-blue-600 group-hover:drop-shadow-sm transition-all duration-150">{t('nav.contact')}</p>
          <hr className="w-0 group-hover:w-3/4 border-none h-[2px] bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-150 rounded-full" />
        </NavLink>
      </ul>
      <div className="flex items-center gap-4">
        {/* Currency Selector */}
        <div className="hidden md:block">
          <CurrencySelector />
        </div>

        {/* Search Button */}
        <button
          onClick={handleSearchClick}
          className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 group"
        >
          <svg className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>

        {/* Profile Dropdown */}
        <div className="group relative">
          {token ? (
            <>
              {userData?.avatar ? (
                <img
                  className="w-9 h-9 rounded-full cursor-pointer object-cover border-2 border-gray-200 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105"
                  src={`http://localhost:4000/uploads/${userData.avatar}`}
                  alt="User Avatar"
                  loading="lazy"
                  onClick={() => {
                    console.log('Avatar clicked - showing dropdown');
                  }}
                  onError={(e) => {
                    // Fallback to default icon if avatar fails to load
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'block';
                  }}
                />
              ) : null}
              <div className={`w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center cursor-pointer hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105 ${userData?.avatar ? 'hidden' : ''}`}>
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="group-hover:block hidden absolute dropdown-menu right-0 pt-4 z-50">
                <div className="flex flex-col gap-2 w-40 py-4 px-5 bg-white text-gray-600 rounded-xl shadow-xl border border-gray-100">
                  <p onClick={() => {
                    console.log('Profile clicked');
                    navigate('/profile');
                  }} className="cursor-pointer hover:text-blue-600 transition-colors py-1">{t('nav.profile')}</p>
                  <p onClick={() => {
                    console.log('Orders clicked');
                    navigate('/orders');
                  }} className="cursor-pointer hover:text-blue-600 transition-colors py-1">{t('nav.orders')}</p>
                  <p onClick={Logout} className="cursor-pointer hover:text-red-500 transition-colors py-1">{t('nav.logout')}</p>
                </div>
              </div>
            </>
          ) : (
            <Link to="/auth/login" className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 group">
              <svg className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
            </Link>
          )}
        </div>
        <Link to="/wishlist" className="relative p-2 rounded-lg hover:bg-red-50 transition-all duration-200 group">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-600 group-hover:text-red-500 transition-colors">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
          {wishlist.length > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg animate-pulse">
              {wishlist.length}
            </span>
          )}
        </Link>

        <Link to="/cart" className="relative p-2 rounded-lg hover:bg-blue-50 transition-all duration-200 group">
          <svg className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"></path>
          </svg>
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg">
            {getCartCount}
          </span>
        </Link>

        <button
          onClick={toggleVisible}
          className="p-2 rounded-lg hover:bg-gray-100 transition-all duration-200 sm:hidden group"
        >
          <svg className="w-5 h-5 text-gray-600 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
      </div>

      {/* Mobile Menu Overlay */}
      {visible && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 sm:hidden"
          onClick={closeMenu}
        />
      )}

      {/* Mobile Menu */}
      <div
        className={`fixed top-0 right-0 h-full w-80 max-w-[90vw] bg-white/95 backdrop-blur-md shadow-2xl z-50 transform transition-all duration-300 ease-in-out sm:hidden border-l border-gray-200/50 ${
          visible ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200/50 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">SafetyPro</h2>
                <p className="text-xs text-gray-500">Thiết bị bảo hộ</p>
              </div>
            </div>
            <button
              onClick={closeMenu}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Menu Items */}
          <div className="flex flex-col text-gray-600 py-4 px-2">
            <NavLink
              onClick={closeMenu}
              className="py-4 px-6 mx-2 rounded-xl border-b border-gray-100 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              to="/home"
            >
              🏠 {t('nav.home')}
            </NavLink>
            <NavLink
              onClick={closeMenu}
              className="py-4 px-6 mx-2 rounded-xl border-b border-gray-100 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              to="/collection"
            >
              🛍️ {t('nav.products')}
            </NavLink>
            <NavLink
              onClick={closeMenu}
              className="py-4 px-6 mx-2 rounded-xl border-b border-gray-100 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              to="/about"
            >
              ℹ️ {t('nav.about')}
            </NavLink>
            <NavLink
              onClick={closeMenu}
              className="py-4 px-6 mx-2 rounded-xl border-b border-gray-100 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              to="/blog"
            >
              📝 {t('nav.blog')}
            </NavLink>
            <NavLink
              onClick={closeMenu}
              className="py-4 px-6 mx-2 rounded-xl border-b border-gray-100 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              to="/contact"
            >
              📞 {t('nav.contact')}
            </NavLink>
            <NavLink
              onClick={closeMenu}
              className="py-4 px-6 mx-2 rounded-xl border-b border-gray-100 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              to="/wishlist"
            >
              ❤️ {t('nav.wishlist')} ({wishlist.length})
            </NavLink>

            {/* Currency Selector for Mobile */}
            <div className="px-6 py-4 mx-2 border-b border-gray-100">
              <CurrencySelector />
            </div>
          </div>

          {/* Footer */}
          <div className="mt-auto p-6 border-t border-gray-200/50 bg-gradient-to-r from-gray-50 to-blue-50">
            <p className="text-sm text-gray-600 text-center font-medium">
              🛡️ SafetyPro - Thiết bị bảo hộ chuyên nghiệp
            </p>
            <p className="text-xs text-gray-500 text-center mt-1">
              Chất lượng - An toàn - Uy tín
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

Navbar.displayName = 'Navbar';

export default Navbar;
