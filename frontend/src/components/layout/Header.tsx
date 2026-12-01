/**
 * Header Component — Top Bar
 * Mobile menu trigger, theme toggle, real notifications panel, user dropdown
 */

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/hooks/useTheme';
import { authApi } from '@/services/auth.service';
import { notificationsApi } from '@/services/data.service';
import { MailStormLogo } from '@/components/ui/MailStormLogo';
import type { NotificationItem } from '@/types';
import toast from 'react-hot-toast';
import {
  Menu,
  Moon,
  Sun,
  LogOut,
  User,
  Bell,
  Search,
  ChevronDown,
  CheckCheck,
  Info,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
} from 'lucide-react';

function formatNotificationTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function getNotificationIcon(type: NotificationItem['type']) {
  switch (type) {
    case 'SUCCESS':
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-[hsl(var(--success))]" />;
    case 'WARNING':
      return <AlertTriangle className="h-4 w-4 shrink-0 text-[hsl(var(--warning))]" />;
    case 'ERROR':
      return <XCircle className="h-4 w-4 shrink-0 text-[hsl(var(--destructive))]" />;
    default:
      return <Info className="h-4 w-4 shrink-0 text-[hsl(var(--primary))]" />;
  }
}

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export default function Header({ onOpenMobileMenu }: HeaderProps) {
  const { user, clearAuth } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const { data: notificationData, isLoading: notificationsLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await notificationsApi.getAll();
      return res.data.data;
    },
    refetchInterval: 30_000,
  });

  const notifications = notificationData?.notifications ?? [];
  const unreadCount = notificationData?.unreadCount ?? 0;

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(id),
    onSuccess: (res, id) => {
      const updatedUnread = res.data.data?.unreadCount;
      queryClient.setQueryData<{ notifications: NotificationItem[]; unreadCount: number } | undefined>(
        ['notifications'],
        (old) => {
          if (!old) return old;
          return {
            notifications: old.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
            unreadCount: typeof updatedUnread === 'number' ? updatedUnread : Math.max(0, old.unreadCount - 1),
          };
        }
      );
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.setQueryData<{ notifications: NotificationItem[]; unreadCount: number } | undefined>(
        ['notifications'],
        (old) => {
          if (!old) return old;
          return {
            notifications: old.notifications.map((n) => ({ ...n, isRead: true })),
            unreadCount: 0,
          };
        }
      );
    },
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowDropdown(false);
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNotificationClick = (item: NotificationItem) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    if (item.link) {
      setShowNotifications(false);
      navigate(item.link);
    }
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch { /* ignore */ }
    clearAuth();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-[hsl(var(--border))] bg-[hsl(var(--background)/0.85)] px-3 pt-[env(safe-area-inset-top)] backdrop-blur-lg min-[769px]:px-6">
      {/* Left: Mobile Menu Button + Brand (<= 768px) / Desktop Search (>= 769px) */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--secondary))] min-[769px]:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 min-[769px]:hidden">
          <MailStormLogo size="sm" />
          <span className="truncate text-base font-bold text-[hsl(var(--foreground))]">
            MailStorm
          </span>
        </div>

        <div className="relative hidden min-[769px]:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
          <input
            type="text"
            placeholder="Search..."
            aria-label="Search"
            className="h-9 w-72 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] pl-10 pr-4 text-sm text-[hsl(var(--foreground))] placeholder-[hsl(var(--muted-foreground))] outline-none transition-all focus:border-[hsl(var(--primary))] focus:ring-2 focus:ring-[hsl(var(--primary)/0.2)]"
          />
        </div>
      </div>

      {/* Right Side */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        {/* Theme Toggle (hidden on ultra-narrow 320px; available in profile menu) */}
        <button
          type="button"
          onClick={toggleTheme}
          className="hidden h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-[hsl(var(--secondary))] min-[360px]:flex"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <Sun className="h-[18px] w-[18px] text-[hsl(var(--muted-foreground))]" />
          ) : (
            <Moon className="h-[18px] w-[18px] text-[hsl(var(--muted-foreground))]" />
          )}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowDropdown(false);
            }}
            aria-expanded={showNotifications}
            aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-[hsl(var(--secondary))]"
          >
            <Bell className="h-[18px] w-[18px] text-[hsl(var(--muted-foreground))]" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[hsl(var(--destructive))] px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              role="region"
              aria-label="Notifications panel"
              className="fixed left-3 right-3 top-[4.25rem] z-50 animate-scale-in overflow-hidden rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
            >
              <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-4 py-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-[hsl(var(--foreground))]">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-[hsl(var(--primary)/0.15)] px-2 py-0.5 text-xs font-medium text-[hsl(var(--primary))]">
                      {unreadCount} unread
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllReadMutation.mutate()}
                    disabled={markAllReadMutation.isPending}
                    className="flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[hsl(var(--primary))] transition-colors hover:bg-[hsl(var(--secondary))] disabled:opacity-50"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[70dvh] overflow-y-auto divide-y divide-[hsl(var(--border))] sm:max-h-96">
                {notificationsLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-5 w-5 animate-spin text-[hsl(var(--muted-foreground))]" />
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                    <Bell className="mb-2 h-8 w-8 text-[hsl(var(--muted-foreground)/0.4)]" />
                    <p className="text-sm font-medium text-[hsl(var(--foreground))]">No notifications yet</p>
                    <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
                      Campaign updates and SMTP alerts will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNotificationClick(item)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[hsl(var(--secondary)/0.5)] ${
                        !item.isRead ? 'bg-[hsl(var(--primary)/0.06)]' : ''
                      }`}
                    >
                      <div className="mt-0.5">{getNotificationIcon(item.type)}</div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`truncate text-sm ${
                              !item.isRead
                                ? 'font-semibold text-[hsl(var(--foreground))]'
                                : 'font-medium text-[hsl(var(--foreground))]'
                            }`}
                          >
                            {item.title}
                          </p>
                          <span className="shrink-0 text-[11px] text-[hsl(var(--muted-foreground))]">
                            {formatNotificationTime(item.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                          {item.message}
                        </p>
                      </div>
                      {!item.isRead && (
                        <span
                          className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[hsl(var(--primary))]"
                          aria-label="Unread"
                        />
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => {
              setShowDropdown((prev) => !prev);
              setShowNotifications(false);
            }}
            aria-expanded={showDropdown}
            aria-label="User menu"
            className="flex h-11 items-center gap-2 rounded-xl px-1.5 transition-colors hover:bg-[hsl(var(--secondary))] sm:px-2"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary text-sm font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="hidden text-left md:block">
              <p className="text-sm font-medium text-[hsl(var(--foreground))]">{user?.name || 'User'}</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">{user?.role || 'USER'}</p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-[hsl(var(--muted-foreground))] md:block" />
          </button>

          {showDropdown && (
            <div className="absolute right-0 top-full mt-2 w-56 animate-scale-in rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-1.5 shadow-xl">
              <div className="px-3 py-2 md:hidden">
                <p className="truncate text-sm font-medium text-[hsl(var(--foreground))]">{user?.name || 'User'}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{user?.role || 'USER'}</p>
              </div>
              <div className="my-1 border-t border-[hsl(var(--border))] md:hidden" />
              <button
                type="button"
                onClick={() => {
                  toggleTheme();
                  setShowDropdown(false);
                }}
                className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--secondary))] min-[360px]:hidden"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('/profile');
                  setShowDropdown(false);
                }}
                className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--secondary))]"
              >
                <User className="h-4 w-4" /> Profile
              </button>
              <div className="my-1 border-t border-[hsl(var(--border))]" />
              <button
                type="button"
                onClick={() => {
                  handleLogout();
                  setShowDropdown(false);
                }}
                className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[hsl(var(--destructive))] transition-colors hover:bg-[hsl(var(--destructive)/0.1)]"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
