/**
 * Sidebar Component — Main Navigation
 * Desktop collapsible sidebar (>= 769px) & mobile full-height drawer (<= 768px)
 */

import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { MailStormLogo } from '@/components/ui/MailStormLogo';
import {
  LayoutDashboard,
  Users,
  FileText,
  Send,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Server,
  Bot,
  X,
} from 'lucide-react';

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  roles?: string[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'SMTP Accounts', icon: Server, path: '/smtp' },
  { label: 'Contacts', icon: Users, path: '/contacts' },
  { label: 'Templates', icon: FileText, path: '/templates' },
  { label: 'Campaigns', icon: Send, path: '/campaigns' },
  { label: 'Reports', icon: BarChart3, path: '/reports' },
  { label: 'AI Command', icon: Bot, path: '/ai-command' },
  { label: 'Settings', icon: Settings, path: '/settings' },
];

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({
  isCollapsed,
  onToggle,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const location = useLocation();
  const { user } = useAuthStore();

  // Lock body scroll and close on Escape when mobile drawer is open
  useEffect(() => {
    if (!isMobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseMobile();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileOpen, onCloseMobile]);

  const renderNavLinks = (collapsed: boolean, closeOnSelect: boolean) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
      {navItems.map((item) => {
        if (item.roles && user && !item.roles.includes(user.role)) return null;

        const isActive =
          location.pathname === item.path || location.pathname.startsWith(item.path + '/');
        const Icon = item.icon;

        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={() => {
              if (closeOnSelect) onCloseMobile();
            }}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'group flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-md shadow-[hsl(var(--primary)/0.3)]'
                : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]',
              collapsed && 'justify-center px-2'
            )}
            title={collapsed ? item.label : undefined}
          >
            <Icon
              className={cn(
                'h-5 w-5 flex-shrink-0',
                isActive && 'text-[hsl(var(--primary-foreground))]'
              )}
            />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar (>= 769px) */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 hidden h-screen flex-col border-r border-[hsl(var(--sidebar-border))] bg-[hsl(var(--sidebar))] sidebar-transition min-[769px]:flex',
          isCollapsed ? 'w-[70px]' : 'w-[260px]'
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center border-b border-[hsl(var(--sidebar-border))] px-4">
          <Link to="/dashboard" className="flex items-center gap-3">
            <MailStormLogo size="sm" />
            <AnimatePresence>
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="overflow-hidden whitespace-nowrap text-lg font-bold text-[hsl(var(--sidebar-foreground))]"
                >
                  MailStorm
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>

        {renderNavLinks(isCollapsed, false)}

        {/* Collapse Toggle (Desktop Only) */}
        <div className="border-t border-[hsl(var(--sidebar-border))] p-3">
          <button
            type="button"
            onClick={onToggle}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex w-full items-center justify-center rounded-xl p-2 text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
          >
            {isCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer (<= 768px) */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 min-[769px]:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Drawer Panel */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-[280px] max-w-[85vw] flex-col border-r border-[hsl(var(--sidebar-border))] bg-[hsl(var(--sidebar))] pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] shadow-2xl"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-[hsl(var(--sidebar-border))] px-4">
                <Link
                  to="/dashboard"
                  onClick={onCloseMobile}
                  className="flex items-center gap-3"
                >
                  <MailStormLogo size="sm" />
                  <span className="text-lg font-bold text-[hsl(var(--sidebar-foreground))]">
                    MailStorm
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation menu"
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {renderNavLinks(false, true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
