'use client';

import { usePathname } from 'next/navigation';
import { IconMenu2, IconSearch, IconBell } from '@tabler/icons-react';
import { useSidebar } from '@/hooks/useSidebar';
import { useAuth } from '@/hooks/useAuth';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/trips': 'Trips',
  '/users': 'Users',
  '/drivers': 'Drivers',
  '/revenue': 'Revenue',
  '/transactions': 'Transactions',
  '/payouts': 'Payouts',
  '/zones': 'Operating Zones',
  '/promos': 'Promotions',
  '/settings': 'Settings',
};

function getPageTitle(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith('/drivers/')) return 'Driver Details';
  if (pathname.startsWith('/trips/')) return 'Trip Details';
  return 'Dashboard';
}

export default function Topbar() {
  const pathname = usePathname();
  const { isOpen, isMobile, toggle } = useSidebar();
  const { user } = useAuth();
  const title = getPageTitle(pathname);

  const email = user?.email || '';
  const initials = email
    .split('@')[0]
    .split(/[._-]/)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 2) || 'KR';

  // On desktop, topbar shifts based on sidebar visibility.
  // On mobile, topbar always spans full width.
  const leftOffset =
    !isMobile && isOpen ? 'left-[228px]' : 'left-0';

  return (
    <header
      className={`fixed top-0 right-0 h-[58px] bg-s1 border-b border-br flex items-center px-6 gap-[14px] z-[150] transition-[left] duration-300 ease-smooth ${leftOffset}`}
    >
      <button
        onClick={toggle}
        className="flex bg-transparent border-0 text-t2 text-2xl cursor-pointer p-1 leading-none transition-all duration-150 items-center justify-center flex-shrink-0 hover:text-tx active:scale-95"
        aria-label="Toggle sidebar"
      >
        <IconMenu2 size={22} />
      </button>

      <span className="font-display text-base font-extrabold whitespace-nowrap text-tx">
        {title}
      </span>

      <div className="flex-1 max-w-[300px] flex items-center gap-2 bg-s2 border border-br rounded-[9px] px-[14px] py-2 ml-2">
        <IconSearch size={16} className="text-t3 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search…"
          className="bg-transparent border-0 outline-none text-tx text-[13px] w-full placeholder:text-t3"
        />
      </div>

      <div className="flex items-center gap-[10px] ml-auto">
        <button className="relative w-9 h-9 border border-br rounded-[9px] flex items-center justify-center cursor-pointer text-t2 bg-transparent transition-all duration-150 hover:bg-s2 hover:text-tx">
          <IconBell size={18} />
          <span className="absolute top-[7px] right-[7px] w-[7px] h-[7px] bg-danger rounded-full border-2 border-s1" />
        </button>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center font-bold text-xs text-black cursor-pointer flex-shrink-0">
          {initials}
        </div>
      </div>
    </header>
  );
}
