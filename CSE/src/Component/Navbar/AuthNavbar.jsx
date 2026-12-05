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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdownKey, setOpenDropdownKey] = useState(null);
  const [openMobileAccordionKey, setOpenMobileAccordionKey] = useState(null);

  const navContainerRef = useRef(null);
  const location = useLocation();
  const isBangla = i18n.language?.startsWith('bn');

  const toggleLanguage = () => {
    i18n.changeLanguage(isBangla ? 'en' : 'bn');
  };

  const navItems = [
    {
      key: 'home',
      type: 'link',
      to: '/',
      end: true,
      label: t('nav.home', { defaultValue: isBangla ? 'হোম' : 'Home' }),
    },
    {
      key: 'dashboard',
      type: 'link',
      to: '/dashboard',
      label: t('nav.dashboard'),
    },
    {
      key: 'buySell',
      type: 'dropdown',
      label: t('nav.buySell'),
      menuWidth: 'w-52',
      children: [
        {
          to: '/search',
          label: t('nav.buy'),
          icon: ShoppingBag,
          iconColor: 'text-purple-300',
        },
        {
          to: '/add-advertisement',
          label: t('nav.sell'),
          icon: PlusCircle,
          iconColor: 'text-emerald-300',
        },
      ],
    },
    {
      key: 'aiServices',
      type: 'dropdown',
      label: t('nav.aiServices', {
        defaultValue: isBangla ? 'AI সেবা' : 'AI Services',
      }),
      menuWidth: 'w-60',
      children: [
        {
          to: '/requirements',
          label: t('nav.aiRecommendation'),
          icon: Sparkles,
          iconColor: 'text-amber-300',
        },
        {
          to: '/ai-product-check',
          label: t('nav.aiProductCheck', {
            defaultValue: isBangla
              ? 'AI প্রোডাক্ট চেকিং'
              : 'AI Product Checking',
          }),
          icon: ScanSearch,
          iconColor: 'text-sky-300',
        },
      ],
    },
    {
      key: 'orders',
      type: 'dropdown',
      label: t('nav.orders', {
        defaultValue: isBangla ? 'অর্ডারসমূহ' : 'Orders',
      }),
      menuWidth: 'w-56',
      children: [
        {
          to: '/my-orders',
          label: t('nav.myOrders', {
            defaultValue: isBangla ? 'আমার অর্ডার' : 'My Orders',
          }),
          icon: ClipboardList,
          iconColor: 'text-purple-300',
        },
        {
          to: '/received-orders',
          label: t('nav.receivedOrders', {
            defaultValue: isBangla ? 'প্রাপ্ত অর্ডার' : 'Received Orders',
          }),
          icon: PackageCheck,
          iconColor: 'text-emerald-300',
        },
      ],
    },
    {
      key: 'profile',
      type: 'link',
      to: '/profile',
      label: t('nav.profile'),
    },
  ];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(e.target)
      ) {
        setOpenDropdownKey(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isDropdownActive = (children = []) =>
    children.some((child) => location.pathname === child.to);

  return (
    <header className="sticky top-2.5 z-50 px-2 sm:px-4 md:px-6">
      <nav
        ref={navContainerRef}
        className="w-full max-w-[1440px] mx-auto rounded-2xl bg-gradient-to-r from-[#170e2b]/92 via-[#231442]/92 to-[#2f1a59]/92 backdrop-blur-xl backdrop-saturate-150 px-4 sm:px-6 md:px-8 py-2.5 border border-purple-300/20 shadow-[0_10px_32px_rgba(14,8,30,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all duration-300"
      >
        <div className="flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <img
              src={logo}
              alt="Surplus Exchange Logo"
              className="h-9 md:h-10 w-auto object-contain"
            />
          </Link>

          {/* Desktop Center Navigation */}
          <div className="hidden md:flex items-center space-x-6 text-[13.5px]">
            {navItems.map((item) => {
              if (item.type === 'link') {
                return (
                  <NavLink
                    key={item.key}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `inline-block pb-1.5 transition-all duration-200 ${
                        isActive
                          ? 'text-white border-b-2 border-white font-semibold -translate-y-0.5'
                          : 'text-white/80 hover:text-white hover:-translate-y-0.5 font-medium'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                );
              }

              const isOpen = openDropdownKey === item.key;
              const isActiveGroup = isDropdownActive(item.children);

              return (
                <div key={item.key} className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdownKey((prev) =>
                        prev === item.key ? null : item.key
                      )
                    }
                    className={`flex items-center gap-1 pb-1.5 transition-all duration-200 cursor-pointer ${
                      isActiveGroup
                        ? 'text-white border-b-2 border-white font-semibold -translate-y-0.5'
                        : 'text-white/80 hover:text-white hover:-translate-y-0.5 font-medium'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 opacity-85 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      className={`absolute left-0 mt-2.5 ${
                        item.menuWidth || 'w-52'
                      } bg-gradient-to-b from-[#1d1136]/95 to-[#28164a]/95 backdrop-blur-2xl backdrop-saturate-150 border border-purple-300/20 rounded-xl shadow-[0_16px_38px_rgba(10,5,24,0.6),inset_0_1px_0_rgba(255,255,255,0.16)] p-1.5 z-50`}
                    >
                      {item.children.map((subItem) => {
                        const IconComponent = subItem.icon;
                        const isSubActive = location.pathname === subItem.to;
                        return (
                          <Link
                            key={subItem.to}
                            to={subItem.to}
                            onClick={() => setOpenDropdownKey(null)}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-all duration-150 ${
                              isSubActive
                                ? 'text-white font-semibold border-l-2 border-white'
                                : 'text-white/80 hover:text-white hover:bg-white/10 font-medium'
                            }`}
                          >
                            <IconComponent
                              className={`w-4 h-4 shrink-0 ${subItem.iconColor}`}
                            />
                            <span>{subItem.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Language Toggle Button */}
            <button
              type="button"
              onClick={toggleLanguage}
              title="Switch Language"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full bg-white/12 hover:bg-white/20 border border-white/20 text-white transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-sky-300" />
              <span>{isBangla ? 'EN' : 'বাংলা'}</span>
            </button>

            {/* Notification Bell */}
            <NotificationBell userId={user?.id} />

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white transition cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-white/15 space-y-1">
            {navItems.map((item) => {
              if (item.type === 'link') {
                return (
                  <NavLink
                    key={item.key}
                    to={item.to}
                    end={item.end}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block px-3.5 py-2.5 text-sm transition-all ${
                        isActive
                          ? 'text-white font-semibold border-l-2 border-white'
                          : 'text-white/80 hover:text-white font-medium'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                );
              }

              const isAccordionOpen = openMobileAccordionKey === item.key;
              const isActiveGroup = isDropdownActive(item.children);

              return (
                <div key={item.key}>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMobileAccordionKey((prev) =>
                        prev === item.key ? null : item.key
                      )
                    }
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm transition-all cursor-pointer ${
                      isActiveGroup
                        ? 'text-white font-semibold border-l-2 border-white'
                        : 'text-white/80 hover:text-white font-medium'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        isAccordionOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isAccordionOpen && (
                    <div className="mt-1 ml-3 pl-3 border-l border-white/25 space-y-1">
                      {item.children.map((subItem) => {
                        const IconComponent = subItem.icon;
                        return (
                          <Link
                            key={subItem.to}
                            to={subItem.to}
                            onClick={() => {
                              setOpenMobileAccordionKey(null);
                              setIsMobileMenuOpen(false);
                            }}
                            className="flex items-center gap-2.5 px-3 py-2 text-sm text-white/80 hover:text-white font-medium"
                          >
                            <IconComponent
                              className={`w-4 h-4 ${subItem.iconColor}`}
                            />
                            <span>{subItem.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </nav>
    </header>
  );
};

export default AuthNavbar;