import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ShoppingBag,
  PlusCircle,
  Globe,
  Sparkles,
  ScanSearch,
  ClipboardList,
  PackageCheck,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import logo from '../../assets/surplusx_logo_transparent_white_text.png';
import NotificationBell from './NotificationBell';

const AuthNavbar = ({ user }) => {
  const { t, i18n } = useTranslation();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileDropdownOpen, setIsMobileDropdownOpen] = useState(false);

  // AI Services Dropdown States
  const [isAiDropdownOpen, setIsAiDropdownOpen] = useState(false);
  const [isMobileAiDropdownOpen, setIsMobileAiDropdownOpen] = useState(false);

  // Orders Dropdown States (Desktop & Mobile)
  const [isOrdersDropdownOpen, setIsOrdersDropdownOpen] = useState(false);
  const [isMobileOrdersDropdownOpen, setIsMobileOrdersDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);
  const aiDropdownRef = useRef(null);
  const ordersDropdownRef = useRef(null);
  const location = useLocation();

  const buyPath = '/search';
  const sellPath = '/add-advertisement';
  const aiRecPath = '/requirements';
  const aiCheckPath = '/ai-product-check';
  const myOrdersPath = '/my-orders';
  const receivedOrdersPath = '/received-orders';

  const isBuyOrSellActive =
    location.pathname === buyPath || location.pathname === sellPath;

  const isAiServiceActive =
    location.pathname === aiRecPath || location.pathname === aiCheckPath;

  const isOrdersActive =
    location.pathname === myOrdersPath || location.pathname === receivedOrdersPath;

  const isBangla = i18n.language?.startsWith('bn');

  const toggleLanguage = () => {
    i18n.changeLanguage(isBangla ? 'en' : 'bn');
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
      if (aiDropdownRef.current && !aiDropdownRef.current.contains(e.target)) {
        setIsAiDropdownOpen(false);
      }
      if (ordersDropdownRef.current && !ordersDropdownRef.current.contains(e.target)) {
        setIsOrdersDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="bg-[#1e232a] text-white px-6 md:px-12 py-3 border-b border-gray-800 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div>
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="Surplus Exchange Logo"
              className="h-11 md:h-12 w-auto object-contain"
            />
          </Link>
        </div>

        <div className="flex items-center space-x-4 md:space-x-6 text-sm font-medium">
          <div className="hidden md:flex items-center space-x-6">

            {/* Home */}
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `pb-1.5 transition-all duration-200 ${
                  isActive
                    ? 'text-white border-b-2 border-[#3f4bc2] font-semibold'
                    : 'text-gray-300 hover:text-white'
                }`
              }
            >
              {t('nav.home', {
                defaultValue: isBangla ? 'হোম' : 'Home',
              })}
            </NavLink>

            
            {/* Dashboard */}
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `pb-1.5 transition-all duration-200 ${
                  isActive
                    ? 'text-white border-b-2 border-[#3f4bc2] font-semibold'
                    : 'text-gray-300 hover:text-white'
                }`
              }
            >
              {t('nav.dashboard')}
            </NavLink>

            

            {/* Buy & Sell Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                className={`flex items-center gap-1 pb-1.5 transition-all duration-200 cursor-pointer ${
                  isBuyOrSellActive
                    ? 'text-white border-b-2 border-[#3f4bc2] font-semibold'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                <span>{t('nav.buySell')}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute left-0 mt-2.5 w-48 bg-[#252b33] border border-gray-700 rounded-md shadow-xl py-1.5 z-50">
                  <Link
                    to={buyPath}
                    onClick={() => setIsDropdownOpen(false)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                      location.pathname === buyPath
                        ? 'bg-[#3f4bc2]/20 text-white font-semibold'
                        : 'text-gray-300 hover:bg-[#2f3640] hover:text-white'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4 text-[#4f5bd5]" />
                    <span>{t('nav.buy')}</span>
                  </Link>

                  <Link
                    to={sellPath}
                    onClick={() => setIsDropdownOpen(false)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                      location.pathname === sellPath
                        ? 'bg-[#3f4bc2]/20 text-white font-semibold'
                        : 'text-gray-300 hover:bg-[#2f3640] hover:text-white'
                    }`}
                  >
                    <PlusCircle className="w-4 h-4 text-emerald-400" />
                    <span>{t('nav.sell')}</span>
                  </Link>
                </div>
              )}
            </div>

            {/* AI Services Dropdown */}
            <div className="relative" ref={aiDropdownRef}>
              <button
                type="button"
                onClick={() => setIsAiDropdownOpen((prev) => !prev)}
                className={`flex items-center gap-1 pb-1.5 transition-all duration-200 cursor-pointer ${
                  isAiServiceActive
                    ? 'text-white border-b-2 border-[#3f4bc2] font-semibold'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                <span>
                  {t('nav.aiServices', {
                    defaultValue: isBangla ? 'AI সেবা' : 'AI Services',
                  })}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isAiDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isAiDropdownOpen && (
                <div className="absolute left-0 mt-2.5 w-60 bg-[#252b33] border border-gray-700 rounded-md shadow-xl py-1.5 z-50">
                  <Link
                    to={aiRecPath}
                    onClick={() => setIsAiDropdownOpen(false)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                      location.pathname === aiRecPath
                        ? 'bg-[#3f4bc2]/20 text-white font-semibold'
                        : 'text-gray-300 hover:bg-[#2f3640] hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>{t('nav.aiRecommendation')}</span>
                  </Link>

                  <Link
                    to={aiCheckPath}
                    onClick={() => setIsAiDropdownOpen(false)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                      location.pathname === aiCheckPath
                        ? 'bg-[#3f4bc2]/20 text-white font-semibold'
                        : 'text-gray-300 hover:bg-[#2f3640] hover:text-white'
                    }`}
                  >
                    <ScanSearch className="w-4 h-4 text-[#4f5bd5] flex-shrink-0" />
                    <span>
                      {t('nav.aiProductCheck', {
                        defaultValue: isBangla
                          ? 'AI প্রোডাক্ট চেকিং'
                          : 'AI Product Checking',
                      })}
                    </span>
                  </Link>
                </div>
              )}
            </div>

            {/* Orders Dropdown (My Orders + Received Orders) */}
            <div className="relative" ref={ordersDropdownRef}>
              <button
                type="button"
                onClick={() => setIsOrdersDropdownOpen((prev) => !prev)}
                className={`flex items-center gap-1 pb-1.5 transition-all duration-200 cursor-pointer ${
                  isOrdersActive
                    ? 'text-white border-b-2 border-[#3f4bc2] font-semibold'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                <span>
                  {t('nav.orders', {
                    defaultValue: isBangla ? 'অর্ডারসমূহ' : 'Orders',
                  })}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isOrdersDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isOrdersDropdownOpen && (
                <div className="absolute left-0 mt-2.5 w-56 bg-[#252b33] border border-gray-700 rounded-md shadow-xl py-1.5 z-50">
                  <Link
                    to={myOrdersPath}
                    onClick={() => setIsOrdersDropdownOpen(false)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                      location.pathname === myOrdersPath
                        ? 'bg-[#3f4bc2]/20 text-white font-semibold'
                        : 'text-gray-300 hover:bg-[#2f3640] hover:text-white'
                    }`}
                  >
                    <ClipboardList className="w-4 h-4 text-[#4f5bd5] flex-shrink-0" />
                    <span>
                      {t('nav.myOrders', {
                        defaultValue: isBangla ? 'আমার অর্ডার' : 'My Orders',
                      })}
                    </span>
                  </Link>

                  <Link
                    to={receivedOrdersPath}
                    onClick={() => setIsOrdersDropdownOpen(false)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                      location.pathname === receivedOrdersPath
                        ? 'bg-[#3f4bc2]/20 text-white font-semibold'
                        : 'text-gray-300 hover:bg-[#2f3640] hover:text-white'
                    }`}
                  >
                    <PackageCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>
                      {t('nav.receivedOrders', {
                        defaultValue: isBangla ? 'প্রাপ্ত অর্ডার' : 'Received Orders',
                      })}
                    </span>
                  </Link>
                </div>
              )}
            </div>

            {/* Profile */}
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `pb-1.5 transition-all duration-200 ${
                  isActive
                    ? 'text-white border-b-2 border-[#3f4bc2] font-semibold'
                    : 'text-gray-300 hover:text-white'
                }`
              }
            >
              {t('nav.profile')}
            </NavLink>
          </div>

          {/* Language Toggle Button */}
          <button
            type="button"
            onClick={toggleLanguage}
            title="Switch Language"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-[#2a3038] border border-gray-700 hover:border-[#4f5bd5] text-gray-200 hover:text-white transition cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#4f5bd5]" />
            <span>{isBangla ? 'EN' : 'বাংলা'}</span>
          </button>

          {/* Notification Bell */}
          <NotificationBell userId={user?.id} />

          {/* Mobile Hamburger */}
          <div className="md:hidden flex items-center">
            <button
              type="button"
              onClick={() => setIsAuthOpen(!isAuthOpen)}
              aria-label="Toggle Menu"
              className="text-gray-300 hover:text-white focus:outline-none cursor-pointer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isAuthOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isAuthOpen && (
        <div className="md:hidden mt-4 space-y-2 pb-3 border-t border-gray-800 pt-3">
          <NavLink
            to="/dashboard"
            onClick={() => setIsAuthOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#2a3038] text-white border-l-4 border-[#008ba9] font-semibold'
                  : 'text-gray-300 hover:bg-[#252b33] hover:text-white'
              }`
            }
          >
            {t('nav.dashboard')}
          </NavLink>

          {/* Mobile Home */}
          <NavLink
            to="/"
            end
            onClick={() => setIsAuthOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#2a3038] text-white border-l-4 border-[#008ba9] font-semibold'
                  : 'text-gray-300 hover:bg-[#252b33] hover:text-white'
              }`
            }
          >
            {t('nav.home', {
              defaultValue: isBangla ? 'হোম' : 'Home',
            })}
          </NavLink>

          {/* Mobile Buy & Sell */}
          <div>
            <button
              type="button"
              onClick={() => setIsMobileDropdownOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm font-medium transition-colors cursor-pointer ${
                isBuyOrSellActive
                  ? 'bg-[#2a3038] text-white border-l-4 border-[#008ba9] font-semibold'
                  : 'text-gray-300 hover:bg-[#252b33] hover:text-white'
              }`}
            >
              <span>{t('nav.buySell')}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  isMobileDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isMobileDropdownOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-gray-700 space-y-1">
                <Link
                  to={buyPath}
                  onClick={() => {
                    setIsMobileDropdownOpen(false);
                    setIsAuthOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded text-sm text-gray-300 hover:bg-[#252b33] hover:text-white"
                >
                  <ShoppingBag className="w-4 h-4 text-[#4f5bd5]" />
                  <span>{t('nav.buy')}</span>
                </Link>
                <Link
                  to={sellPath}
                  onClick={() => {
                    setIsMobileDropdownOpen(false);
                    setIsAuthOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded text-sm text-gray-300 hover:bg-[#252b33] hover:text-white"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-400" />
                  <span>{t('nav.sell')}</span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile AI Services */}
          <div>
            <button
              type="button"
              onClick={() => setIsMobileAiDropdownOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm font-medium transition-colors cursor-pointer ${
                isAiServiceActive
                  ? 'bg-[#2a3038] text-white border-l-4 border-[#008ba9] font-semibold'
                  : 'text-gray-300 hover:bg-[#252b33] hover:text-white'
              }`}
            >
              <span>
                {t('nav.aiServices', {
                  defaultValue: isBangla ? 'AI সেবা' : 'AI Services',
                })}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  isMobileAiDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isMobileAiDropdownOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-gray-700 space-y-1">
                <Link
                  to={aiRecPath}
                  onClick={() => {
                    setIsMobileAiDropdownOpen(false);
                    setIsAuthOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded text-sm text-gray-300 hover:bg-[#252b33] hover:text-white"
                >
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>{t('nav.aiRecommendation')}</span>
                </Link>
                <Link
                  to={aiCheckPath}
                  onClick={() => {
                    setIsMobileAiDropdownOpen(false);
                    setIsAuthOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded text-sm text-gray-300 hover:bg-[#252b33] hover:text-white"
                >
                  <ScanSearch className="w-4 h-4 text-[#4f5bd5]" />
                  <span>
                    {t('nav.aiProductCheck', {
                      defaultValue: isBangla
                        ? 'AI প্রোডাক্ট চেকিং'
                        : 'AI Product Checking',
                    })}
                  </span>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Orders Accordion (My Orders + Received Orders) */}
          <div>
            <button
              type="button"
              onClick={() => setIsMobileOrdersDropdownOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm font-medium transition-colors cursor-pointer ${
                isOrdersActive
                  ? 'bg-[#2a3038] text-white border-l-4 border-[#008ba9] font-semibold'
                  : 'text-gray-300 hover:bg-[#252b33] hover:text-white'
              }`}
            >
              <span>
                {t('nav.orders', {
                  defaultValue: isBangla ? 'অর্ডারসমূহ' : 'Orders',
                })}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  isMobileOrdersDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isMobileOrdersDropdownOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-gray-700 space-y-1">
                <Link
                  to={myOrdersPath}
                  onClick={() => {
                    setIsMobileOrdersDropdownOpen(false);
                    setIsAuthOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded text-sm text-gray-300 hover:bg-[#252b33] hover:text-white"
                >
                  <ClipboardList className="w-4 h-4 text-[#4f5bd5]" />
                  <span>
                    {t('nav.myOrders', {
                      defaultValue: isBangla ? 'আমার অর্ডার' : 'My Orders',
                    })}
                  </span>
                </Link>
                <Link
                  to={receivedOrdersPath}
                  onClick={() => {
                    setIsMobileOrdersDropdownOpen(false);
                    setIsAuthOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded text-sm text-gray-300 hover:bg-[#252b33] hover:text-white"
                >
                  <PackageCheck className="w-4 h-4 text-emerald-400" />
                  <span>
                    {t('nav.receivedOrders', {
                      defaultValue: isBangla ? 'প্রাপ্ত অর্ডার' : 'Received Orders',
                    })}
                  </span>
                </Link>
              </div>
            )}
          </div>

          <NavLink
            to="/profile"
            onClick={() => setIsAuthOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2 rounded text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#2a3038] text-white border-l-4 border-[#008ba9] font-semibold'
                  : 'text-gray-300 hover:bg-[#252b33] hover:text-white'
              }`
            }
          >
            {t('nav.profile')}
          </NavLink>
        </div>
      )}
    </nav>
  );
};

export default AuthNavbar;