'use client'

import React, { useState } from 'react';
import Link from 'next/link';
import {
  IoHomeOutline,
  IoListOutline,
  IoLogInOutline,
  IoPersonAddOutline,
  IoMailOutline,
  IoCartOutline,
  IoPersonOutline,
  IoLogOutOutline,
  IoSettingsOutline,
  IoHeartOutline,
  IoAddOutline,
  IoPeopleOutline,
  IoShieldOutline,
  IoDocumentTextOutline,
} from 'react-icons/io5';
import Image from 'next/image';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/app/store';
import { clearUser } from '@/app/store/services/userSlice';
import { useRouter } from 'next/navigation';


const MENUS = {
  guest: [
    { label: 'Home', href: '/', icon: <IoHomeOutline className="text-lg" /> },
    {
      label: 'Listings',
      href: '/all-listings',
      icon: <IoListOutline className="text-lg" />,
      children: [
        { label: 'All', href: '/all-listings', icon: <IoListOutline className="text-lg" /> },
        { label: 'Create Listing', href: '/user/create-listing', icon: <IoAddOutline className="text-lg" /> },
      ]
    },
    { label: 'Login', href: '/login', icon: <IoLogInOutline className="text-lg" /> },
    { label: 'Signup', href: '/sign-up', icon: <IoPersonAddOutline className="text-lg" /> },
  ],
  user: [
    { label: 'Home', href: '/', icon: <IoHomeOutline className="text-lg" /> },
    {
      label: 'Listings',
      href: '/all-listings',
      icon: <IoListOutline className="text-lg" />,
      children: [
        { label: 'All', href: '/all-listings', icon: <IoListOutline className="text-lg" /> },
        { label: 'My Listing', href: '/user/my-listings', icon: <IoDocumentTextOutline className="text-lg" /> },
        { label: 'Saved Listing', href: '/user/saved-listings', icon: <IoHeartOutline className="text-lg" /> },
        { label: 'Create Listing', href: '/user/create-listing', icon: <IoAddOutline className="text-lg" /> },
      ]
    },
    { label: 'Orders', href: '/user/my-orders/order-sold', icon: <IoCartOutline className="text-lg" /> },

    { label: 'Messages', href: '/user/my-messages', icon: <IoMailOutline className="text-lg" /> },
    {
      label: 'Profile',
      href: '/user/settings',
      icon: <IoPersonOutline className="text-lg" />,
      children: [
        { label: 'Settings', href: '/user/settings', icon: <IoSettingsOutline className="text-lg" /> },
        { label: 'Logout', href: '/logout', icon: <IoLogOutOutline className="text-lg" /> },
      ]
    },
  ],
  admin: [
    { label: 'Home', href: '/admin', icon: <IoShieldOutline className="text-lg" /> },
    {
      label: 'Listings',
      href: '/admin/all-listings',
      icon: <IoListOutline className="text-lg" />,
      children: [
        { label: 'All Listings', href: '/admin/all-listings', icon: <IoListOutline className="text-lg" /> },
        { label: 'Pending Approval', href: '/admin/pending-approvals', icon: <IoDocumentTextOutline className="text-lg" /> },

      ]
    },
    { label: 'Categories', href: '/admin/categories', icon: <IoPeopleOutline className="text-lg" /> },
    { label: 'Manage Users', href: '/admin/users', icon: <IoPeopleOutline className="text-lg" /> },
    { label: 'Manage Orders', href: '/admin/manage-orders', icon: <IoPeopleOutline className="text-lg" /> },
    { label: 'Contact Us', href: '/admin/contact-us', icon: <IoPeopleOutline className="text-lg" /> },
    { label: 'Logout', href: '/logout', icon: <IoLogOutOutline className="text-lg" /> },

    // { label: 'Ads', href: '/admin/ads', icon: <IoPeopleOutline className="text-lg" /> },

  ],
};

type Role = 'guest' | 'user' | 'admin';

const Navbar = () => {
  const dispatch = useDispatch();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState<number | null>(null);
  const user = useSelector((state: RootState) => state.user.user);
  const role: Role = user?.role === 'admin' ? 'admin' : user?.role === 'user' ? 'user' : 'guest';
  const menus = MENUS[role].map(menu => {
    if (role === 'user' && menu.label === 'Profile') {
      return {
        ...menu,
        label: user?.username || 'Profile',
      };
    }
    return menu;
  });
  const router = useRouter();

  const handleLogout = () => {
    dispatch(clearUser());
    router.replace('/login');
  };

  const toggleSubMenu = (index: number) => {
    setOpenSubMenu(openSubMenu === index ? null : index);
  };

  return (
    <nav className="w-full bg-black text-[var(--foreground)] shadow-md sticky top-0 z-50">
      <div className="mx-auto px-4 sm:px-6 lg:px-20 xl:px-30 flex items-center justify-between h-16">
        {/* Logo */}
        <div className="flex-shrink-0 flex items-center">
          <Link href="/" className="flex items-center space-x-3 rtl:space-x-reverse">
            <Image
              src="/images/logo.png"
              alt="logo"
              width={150}
              height={50}
              className="object-contain w-[140px]"
                priority
            />
          </Link>
        </div>

        {/* Desktop Menu */}
        <div className="hidden lg:flex space-x-0 items-center">
          {menus.map((menu: any, index: any) => (
            <div key={index} className="relative group">
              {menu.label === 'Logout' ? (
                <button
                  onClick={handleLogout}
                  className={`px-3 py-2 text-lg rounded flex items-center space-x-1 hover:text-[var(--bright-green)] transition-colors duration-200 font-medium`}
                >
                  <span>{menu.icon}</span>
                  <span>{menu.label}</span>
                </button>
              ) : (
                <Link
                  href={menu.href}
                  className={`px-3 py-2 text-lg rounded flex items-center space-x-1 hover:text-[var(--bright-green)] transition-colors duration-200 font-medium ${menu.label === 'Signup' ? 'bg-[var(--bright-yellow)] text-black hover:bg-[var(--bright-green)] hover:text-black ' : 'hover:bg-black'
                    }`}
                >
                  <span>{menu.icon}</span>
                  <span>{menu.label}</span>
                </Link>
              )}
              {menu.children && (
                <div className="absolute left-0 min-w-40 bg-black text-[var(--foreground)] rounded shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-200 z-20">
                  {menu.children.map((child: any, childIndex: any) => (
                    child.label === 'Logout' ? (
                      <button
                        key={childIndex}
                        onClick={handleLogout}
                        className="block px-4 py-2 hover:text-[var(--bright-green)] rounded transition-colors duration-150 flex items-center space-x-2 w-full text-left"
                      >
                        <span>{child.icon}</span>
                        <span>{child.label}</span>
                      </button>
                    ) : (
                      <Link
                        key={childIndex}
                        href={child.href}
                        className="block px-4 py-2 hover:text-[var(--bright-green)] rounded transition-colors duration-150 flex items-center space-x-2"
                      >
                        <span>{child.icon}</span>
                        <span>{child.label}</span>
                      </Link>
                    )
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Mobile Hamburger */}
        <div className="lg:hidden flex items-center">
          <button
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex items-center justify-center p-2 rounded hover:bg-[var(--foreground)] hover:text-[var(--background)] focus:outline-none transition-colors"
            aria-label="Toggle menu"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu - Drawer */}
      <div className={`lg:hidden fixed inset-y-0 right-0 w-4/5 max-w-sm bg-[var(--background)] shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}>
        <div className="flex flex-col h-full overflow-y-auto">
          <div className="p-4 border-b border-gray-200 flex items-end justify-end">
            <button
              onClick={() => setMobileOpen(false)}
              className="text-gray-500 hover:text-gray-700 focus:outline-none"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 px-4 py-2">
            {menus.map((menu: any, index: any) => (
              <div key={index} className="mb-2">
                <div
                  onClick={() => menu.children ? toggleSubMenu(index) : null}
                  className={`flex items-center justify-between px-3 py-3 rounded-lg ${menu.children ? 'cursor-pointer' : ''
                    } ${menu.label === 'Signup' ? 'bg-[var(--bright-yellow)] text-black' : ''
                    }`}
                >
                  {menu.label === 'Logout' ? (
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 font-medium w-full text-left"
                    >
                      <span>{menu.icon}</span>
                      <span>{menu.label}</span>
                    </button>
                  ) : (
                    <Link
                      href={menu.href}
                      className={`flex items-center space-x-2 font-medium ${!menu.children ? 'w-full' : ''}`}
                      onClick={(e) => {
                        if (menu.children) {
                          e.preventDefault();
                        } else {
                          setMobileOpen(false);
                        }
                      }}
                    >
                      <span>{menu.icon}</span>
                      <span>{menu.label}</span>
                    </Link>
                  )}
                  {menu.children && (
                    <span>
                      {openSubMenu === index ? (
                        <IoIosArrowUp classNametext-lg />
                      ) : (
                        <IoIosArrowDown className='text-lg' />
                      )}
                    </span>
                  )}
                </div>
                {menu.children && openSubMenu === index && (
                  <div className="ml-4 mt-1 space-y-1">
                    {menu.children.map((child: any, childIndex: any) => (
                      child.label === 'Logout' ? (
                        <button
                          key={childIndex}
                          onClick={handleLogout}
                          className="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2 w-full text-left"
                        >
                          <span>{child.icon}</span>
                          <span>{child.label}</span>
                        </button>
                      ) : (
                        <Link
                          key={childIndex}
                          href={child.href}
                          onClick={() => setMobileOpen(false)}
                          className="block px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center space-x-2"
                        >
                          <span>{child.icon}</span>
                          <span>{child.label}</span>
                        </Link>
                      )
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </nav>
  );
};

export default Navbar;