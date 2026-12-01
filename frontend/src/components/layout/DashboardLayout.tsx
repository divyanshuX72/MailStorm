/**
 * Dashboard Layout — Main App Shell
 * Responsive: mobile drawer (<= 768px) + collapsible desktop sidebar (>= 769px)
 */

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { cn } from '@/lib/utils';

export default function DashboardLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex min-h-[100dvh] bg-[hsl(var(--background))]">
      {/* Sidebar / Mobile Navigation Drawer */}
      <Sidebar
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(!isCollapsed)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Content */}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col sidebar-transition ml-0',
          isCollapsed ? 'min-[769px]:ml-[70px]' : 'min-[769px]:ml-[260px]'
        )}
      >
        <Header onOpenMobileMenu={() => setIsMobileOpen(true)} />
        <main className="flex-1 min-w-0">
          <div className="page-container animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
