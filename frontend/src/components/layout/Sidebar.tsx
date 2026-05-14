'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  HeartHandshake,
  GitBranch,
  FileText,
  BarChart3,
  Users,
  Shield,
  Bell,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Languages,
  Settings,
  Brain,
  MessageCircle,
  FileSpreadsheet,
  ClipboardCheck,
  Building2,
  Calendar,
  HelpCircle,
  BookOpen,
  User,
} from 'lucide-react';
import { cn, clearAuthTokens } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface SidebarProps {
  user: { firstName: string; lastName: string; role: string; organization?: string } | null;
}

const adminRoles = ['SUPER_ADMIN', 'ADMIN'];

const navItems = [
  { href: '/dashboard', labelKey: 'nav.dashboard', defaultLabel: 'Dashboard', icon: LayoutDashboard },
  { href: '/investments', labelKey: 'nav.investments', defaultLabel: 'Investments', icon: Briefcase },
  { href: '/oda', labelKey: 'nav.oda', defaultLabel: 'ODA Projects', icon: HeartHandshake },
  { href: '/workflow', labelKey: 'nav.workflow', defaultLabel: 'Workflow', icon: GitBranch },
  { href: '/documents', labelKey: 'nav.documents', defaultLabel: 'Documents', icon: FileText },
  { href: '/reports', labelKey: 'nav.reports', defaultLabel: 'Reports', icon: FileSpreadsheet },
  { href: '/compliance', labelKey: 'nav.compliance', defaultLabel: 'Compliance', icon: ClipboardCheck },
  { href: '/analytics', labelKey: 'nav.analytics', defaultLabel: 'Analytics', icon: BarChart3 },
  { href: '/calendar', labelKey: 'nav.calendar', defaultLabel: 'Calendar', icon: Calendar },
  { href: '/donors', labelKey: 'nav.donors', defaultLabel: 'Donors', icon: Building2 },
  { href: '/users', labelKey: 'nav.users', defaultLabel: 'Users', icon: Users },
  { href: '/audit', labelKey: 'nav.audit', defaultLabel: 'Audit Logs', icon: Shield },
  { href: '/dashboard/ai', labelKey: 'nav.ai', defaultLabel: 'AI Assistant', icon: Brain },
  { href: '/dashboard/telegram', labelKey: 'nav.telegram', defaultLabel: 'Telegram Bot', icon: MessageCircle },
  { href: '/profile', labelKey: 'nav.profile', defaultLabel: 'My Profile', icon: User },
  { href: '/settings', labelKey: 'nav.settings', defaultLabel: 'Settings', icon: Settings, adminOnly: true },
  { href: '/help', labelKey: 'nav.help', defaultLabel: 'Help', icon: HelpCircle },
  { href: '/api-docs', labelKey: 'nav.apiDocs', defaultLabel: 'API Docs', icon: BookOpen },
];

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t, toggleLocale, locale } = useI18n();

  const handleLogout = () => {
    clearAuthTokens();
    router.push('/login');
  };

  const sidebarContent = (
    <div className={cn('flex flex-col h-full', collapsed ? 'w-16' : 'w-64')}>
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        {!collapsed && (
          <div>
            <h2 className="font-bold text-cdc-700 text-sm">CDC Platform</h2>
            <p className="text-xs text-gray-500">Data Management</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex p-1 rounded-lg hover:bg-gray-100"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 rounded-lg hover:bg-gray-100"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems
          .filter((item) => !item.adminOnly || (user && adminRoles.includes(user.role)))
          .map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-cdc-50 text-cdc-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
              )}
              title={collapsed ? t(item.labelKey) || item.defaultLabel : undefined}
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={20} className="flex-shrink-0" />
              {!collapsed && <span>{t(item.labelKey) || item.defaultLabel}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-gray-200 space-y-1">
        <button
          onClick={toggleLocale}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <Languages size={20} />
          {!collapsed && <span>{locale === 'en' ? 'ភាសាខ្មែរ' : 'English'}</span>}
        </button>

        {!collapsed && user && (
          <div className="mb-1 px-3 py-2 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-gray-500 truncate">{user.role}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut size={20} />
          {!collapsed && <span>{t('auth.logout')}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md border"
      >
        <Menu size={20} />
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 bg-white border-r border-gray-200 transition-all duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          collapsed ? 'lg:w-16' : 'lg:w-64',
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
