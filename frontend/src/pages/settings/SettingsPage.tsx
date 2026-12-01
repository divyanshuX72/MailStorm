/**
 * Settings Page
 * Theme persistence and live authenticated account details
 */

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/services/auth.service';
import { MailStormLogo } from '@/components/ui/MailStormLogo';
import { Moon, Sun, Shield, Info, Loader2 } from 'lucide-react';

function formatLocalDate(isoDate?: string | null): string {
  if (!isoDate) return 'Unavailable';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Unavailable';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

function formatLocalDateTime(isoDate?: string | null): string {
  if (!isoDate) return 'No login recorded yet';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Unavailable';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(parsed);
}

export default function SettingsPage() {
  const { toggleTheme, isDark } = useTheme();
  const { user, updateUser } = useAuthStore();

  const { data: profileData, isLoading, isError } = useQuery({
    queryKey: ['auth-profile'],
    queryFn: async () => {
      const res = await authApi.getProfile();
      return res.data.data;
    },
    staleTime: 30_000,
  });

  useEffect(() => {
    if (profileData) {
      updateUser(profileData);
    }
  }, [profileData, updateUser]);

  const activeUser = profileData ?? user;

  const accountRows = [
    {
      label: 'Account Type',
      value: activeUser
        ? activeUser.role === 'ADMIN'
          ? 'Administrator'
          : 'Standard User'
        : isError
          ? 'Unavailable'
          : '—',
    },
    {
      label: 'Account Status',
      value: activeUser
        ? activeUser.isActive
          ? 'Active'
          : 'Inactive'
        : isError
          ? 'Unavailable'
          : '—',
    },
    {
      label: 'Member Since',
      value: activeUser ? formatLocalDate(activeUser.createdAt) : isError ? 'Unavailable' : '—',
    },
    {
      label: 'Last Login',
      value: activeUser ? formatLocalDateTime(activeUser.lastLoginAt) : isError ? 'Unavailable' : '—',
    },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Settings</h1>
        <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">Application preferences</p>
      </div>

      {/* Appearance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6"
      >
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />} Appearance
        </h3>
        <div className="flex items-center justify-between rounded-xl bg-[hsl(var(--secondary)/0.5)] p-4">
          <div>
            <p className="font-medium text-[hsl(var(--foreground))]">Dark Mode</p>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Toggle between light and dark theme (saved to your account)
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label="Toggle dark mode"
            onClick={toggleTheme}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:ring-offset-2 focus:ring-offset-[hsl(var(--card))] ${
              isDark ? 'bg-[hsl(var(--primary))]' : 'bg-[hsl(var(--border))]'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                isDark ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </motion.div>

      {/* Account Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Shield className="h-5 w-5" /> Account
          </h3>
          {isLoading && <Loader2 className="h-4 w-4 animate-spin text-[hsl(var(--muted-foreground))]" />}
        </div>

        {isLoading && !activeUser ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-11 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {accountRows.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-4 rounded-lg p-3 hover:bg-[hsl(var(--secondary)/0.3)]"
              >
                <span className="text-sm text-[hsl(var(--muted-foreground))]">{item.label}</span>
                <span className="text-right text-sm font-medium text-[hsl(var(--foreground))]">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* About */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6"
      >
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <Info className="h-5 w-5" /> About
        </h3>
        <div className="flex items-center gap-4">
          <MailStormLogo size="md" shape="circle" />
          <div>
            <p className="font-semibold text-[hsl(var(--foreground))]">MailStorm</p>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Email Campaign Management System v1.0.0
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
