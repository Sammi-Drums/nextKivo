'use client';

import { SidebarProvider, useSidebar } from '@/hooks/useSidebar';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';

function MainArea({ children }) {
  const { isOpen, isMobile } = useSidebar();
  // Push main content right when desktop sidebar is open.
  const marginLeft = !isMobile && isOpen ? 'ml-[228px]' : 'ml-0';

  return (
    <main
      className={`pt-[58px] min-h-screen transition-[margin] duration-300 ease-smooth relative z-[1] ${marginLeft}`}
    >
      <div className="px-7 py-[26px] animate-fade-in">{children}</div>
    </main>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <SidebarProvider>
      <Sidebar />
      <Topbar />
      <MainArea>{children}</MainArea>
    </SidebarProvider>
  );
}
