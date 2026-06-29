'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconLayoutDashboard,
  IconCar,
  IconUsers,
  IconSteeringWheel,
  IconChartAreaLine,
  IconReceipt,
  IconCash,
  IconMapPin,
  IconDiscount,
  IconSettings,
  IconLayoutSidebarLeftCollapse,
  IconLogout,
  IconShield,
} from '@tabler/icons-react';
import { useSidebar } from '@/hooks/useSidebar';
import { useAuth } from '@/hooks/useAuth';

const NAV_GROUPS = [
  {
    group: 'Main',
    items: [
      { href: '/', label: 'Dashboard', icon: IconLayoutDashboard },
      { href: '/trips', label: 'Trips', icon: IconCar },
      { href: '/passengers', label: 'Passengers', icon: IconUsers },
      { href: '/drivers', label: 'Drivers', icon: IconSteeringWheel },
    ],
  },
  {
    group: 'Finance',
    items: [
      { href: '/revenue', label: 'Revenue', icon: IconChartAreaLine },
      { href: '/transactions', label: 'Transactions', icon: IconReceipt },
      { href: '/payouts', label: 'Payouts', icon: IconCash },
    ],
  },
  {
    group: 'Configuration',
    items: [
      { href: '/zones', label: 'Zones', icon: IconMapPin },
      { href: '/promos', label: 'Promos', icon: IconDiscount },
      { href: '/team', label: 'Admin Team', icon: IconShield },
      { href: '/settings', label: 'Settings', icon: IconSettings },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { isOpen, isMobile, close, toggle } = useSidebar();
  const { user, logout } = useAuth();

  const email = user?.email || '';
  const initials = email
    .split('@')[0]
    .split(/[._-]/)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 2) || 'KR';

  return (
    <>
      {isMobile && (
        <div
          className={`fixed inset-0 bg-black/60 z-[170] transition-opacity duration-300 ease-smooth ${
            isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          onClick={close}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 w-[228px] bg-s1 border-r border-br z-[180] flex flex-col overflow-x-hidden transition-[left] duration-300 ease-smooth ${
          isOpen ? 'left-0' : 'left-[-228px]'
        }`}
      >
        <div className="flex items-center gap-[11px] px-4 pt-[18px] pb-4 border-b border-br flex-shrink-0">
          <div className="w-9 h-9 bg-primary rounded-r flex items-center justify-center font-display font-extrabold text-sm text-black tracking-tight">
            KR
          </div>
          <div className="font-display font-extrabold text-base whitespace-nowrap">
            Kivo <span className="text-primary">Rides</span>
          </div>
        </div>

        <nav className="flex-1 px-[10px] py-[14px] overflow-y-auto min-h-0">
          {NAV_GROUPS.map((group) => (
            <div key={group.group}>
              <div className="text-[10px] font-semibold tracking-[0.1em] uppercase text-t3 px-[10px] pt-[10px] pb-1 whitespace-nowrap">
                {group.group}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => isMobile && close()}
                    className={`flex items-center gap-[9px] px-[10px] py-[9px] rounded-r cursor-pointer transition-all duration-200 ease-smooth mb-px whitespace-nowrap relative active:scale-[.98] ${
                      active
                        ? 'bg-primary-faint text-primary font-medium'
                        : 'text-t2 hover:bg-s2 hover:text-tx'
                    }`}
                  >
                    <Icon size={17} className="flex-shrink-0" />
                    <span className="flex-1 overflow-hidden">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-br p-[10px] pb-3 flex-shrink-0">
          <div className="flex items-center gap-[9px] bg-s2 rounded-r p-[10px] overflow-hidden">
            <div className="w-[34px] h-[34px] rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center font-bold text-xs text-black flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-medium whitespace-nowrap truncate">
                {email || 'Admin'}
              </div>
              <div className="text-[11px] text-t2 whitespace-nowrap">Super Admin</div>
            </div>
          </div>

          <button
            onClick={logout}
            className="mt-[10px] w-full bg-transparent border border-danger/25 text-danger px-[10px] py-[10px] rounded-r cursor-pointer transition-all duration-150 text-sm flex items-center justify-center gap-[6px] hover:bg-danger-faint"
          >
            <IconLogout size={16} />
            Sign Out
          </button>

          {!isMobile && (
            <button
              onClick={toggle}
              className="mt-[6px] w-full bg-transparent border border-br2 text-t2 px-[10px] py-[10px] rounded-r cursor-pointer transition-all duration-150 text-sm flex items-center justify-center gap-[6px] hover:bg-s2 hover:text-tx"
            >
              <IconLayoutSidebarLeftCollapse size={16} />
              Hide sidebar
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
