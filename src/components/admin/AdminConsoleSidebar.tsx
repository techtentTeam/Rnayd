import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Compass,
  Cpu,
  FileEdit,
  FileText,
  Filter,
  Globe2,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import type { AdminSubTab } from '../../../shared/types';

interface NavItem {
  id: AdminSubTab;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

interface AdminConsoleSidebarProps {
  activeSubTab: AdminSubTab;
  onSelectTab: (tab: AdminSubTab) => void;
  pendingVerificationCount: number;
  pendingProposalsCount: number;
  openReportsCount: number;
  pendingRecommendationsCount: number;
  activeRestrictionsCount: number;
  activeDesksCount: number;
  auditLogsCount: number;
  mobileOpen: boolean;
  onToggleMobile: (open: boolean) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onLogout: () => void;
}

export const AdminConsoleSidebar: React.FC<AdminConsoleSidebarProps> = React.memo(({
  activeSubTab,
  onSelectTab,
  pendingVerificationCount,
  pendingProposalsCount,
  openReportsCount,
  pendingRecommendationsCount,
  activeRestrictionsCount,
  activeDesksCount,
  auditLogsCount,
  mobileOpen,
  onToggleMobile,
  onRefresh,
  isRefreshing,
  onLogout,
}) => {
  const groups: NavGroup[] = [
    {
      title: 'القيادة والفلترة',
      items: [
        { id: 'OVERVIEW', label: 'نظرة عامة', icon: LayoutDashboard },
        { id: 'SMART_FILTERS', label: 'الفلترة الذكية الموحدة', icon: Filter },
      ],
    },
    {
      title: 'الحسابات والقيود',
      items: [
        {
          id: 'ACCOUNTS',
          label: 'الحسابات والقيود',
          icon: Users,
          badge: activeRestrictionsCount > 0 ? activeRestrictionsCount : undefined,
        },
      ],
    },
    {
      title: 'الإشراف الإقليمي',
      items: [
        {
          id: 'SUPERVISOR_DESKS',
          label: 'مكاتب اللغة والإقليم',
          icon: Globe2,
          badge: activeDesksCount > 0 ? activeDesksCount : undefined,
        },
      ],
    },
    {
      title: 'التحقق والرادار الدولي',
      items: [
        {
          id: 'VERIFICATION',
          label: 'طابور التحقق',
          icon: UserCheck,
          badge: pendingVerificationCount > 0 ? pendingVerificationCount : undefined,
        },
        {
          id: 'CHANNEL_UPDATES',
          label: 'تحديثات القنوات',
          icon: FileEdit,
          badge: pendingProposalsCount > 0 ? pendingProposalsCount : undefined,
        },
        {
          id: 'REPORTS',
          label: 'البلاغات',
          icon: AlertTriangle,
          badge: openReportsCount > 0 ? openReportsCount : undefined,
        },
        {
          id: 'INTL_RECOMMENDATIONS',
          label: 'التوصيات الدولية والرادار',
          icon: ShieldCheck,
          badge: pendingRecommendationsCount > 0 ? pendingRecommendationsCount : undefined,
        },
      ],
    },
    {
      title: 'النظام والحوكمة',
      items: [
        { id: 'WEIGHTS', label: 'محرك العدالة', icon: SlidersHorizontal },
        { id: 'TAXONOMY', label: 'تصنيفات الصناع', icon: Compass },
        { id: 'HUMANITARIAN_TAXONOMY', label: 'التصنيف الإنساني', icon: HeartHandshake },
        { id: 'BROADCAST', label: 'بث الإشعارات', icon: Megaphone },
        {
          id: 'AUDIT',
          label: 'سجل التدقيق',
          icon: FileText,
          badge: auditLogsCount > 0 ? auditLogsCount : undefined,
        },
        { id: 'SWEEPER', label: 'المكنسة البرمجية', icon: Trash2 },
        { id: 'ENCRYPTION', label: 'أمن النقل والجلسات', icon: Wifi },
        { id: 'ERRORS', label: 'دليل الأخطاء', icon: BookOpen },
        { id: 'FUTURE_EXTENSIONS', label: 'التوسعات المستقبلية', icon: Cpu },
      ],
    },
  ];

  const handleSelect = (id: AdminSubTab) => {
    onSelectTab(id);
    onToggleMobile(false);
  };

  const renderNavBody = () => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 border-l border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center justify-between px-3 py-3 border-b border-neutral-200 dark:border-neutral-800">
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
            إدارة نور الأماني
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            مركز الحوكمة والإشراف
          </div>
        </div>
        <button
          type="button"
          onClick={() => onToggleMobile(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
          aria-label="إغلاق القائمة"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-2.5 space-y-4">
        {groups.map((group) => (
          <div key={group.title} className="space-y-1">
            <div className="px-2 text-[10px] font-semibold tracking-wider text-slate-500 dark:text-slate-400">
              {group.title}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeSubTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0 truncate">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && (
                      <span
                        className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
                          active
                            ? 'bg-white/20 text-white dark:bg-slate-900/15 dark:text-slate-900'
                            : 'bg-neutral-200/70 text-slate-700 dark:bg-neutral-800 dark:text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-2 border-t border-neutral-200 dark:border-neutral-800 space-y-1">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="w-full flex items-center justify-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 transition cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>تحديث البيانات</span>
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-2 self-start h-[calc(100vh-1rem)] rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800">
        {renderNavBody()}
      </aside>

      {/* Mobile Drawer Trigger */}
      <button
        type="button"
        onClick={() => onToggleMobile(true)}
        className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer whitespace-nowrap"
      >
        <Menu className="w-4 h-4" />
        <span>الأقسام</span>
      </button>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl">{renderNavBody()}</div>
          <button
            type="button"
            className="flex-1 bg-black/40 cursor-pointer"
            onClick={() => onToggleMobile(false)}
            aria-label="إغلاق القائمة الجانبية"
          />
        </div>
      )}
    </>
  );
});

AdminConsoleSidebar.displayName = 'AdminConsoleSidebar';
