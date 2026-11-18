import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Bell,
  CheckCheck,
  Smartphone,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { NotificationManager } from './NotificationManager';
import { NotificationPopoverList } from './header/NotificationPopoverList';
import { Language, UserRole } from '../types';
import {
  buildNotificationNavigationContext,
  canNavigateNotificationAction,
  getNotificationCenterLabels,
  getRoleHeaderInfo,
  NotificationFilterMode,
  ScopedNotification,
} from '../lib/notificationRoleUtils';

export interface NotificationBellStateProps {
  roleNotifications: ScopedNotification[];
  filteredRoleNotifications?: ScopedNotification[];
  filterMode?: NotificationFilterMode;
  setFilterMode?: (mode: NotificationFilterMode) => void;
  roleUnreadCount: number;
  hasOwnedRoleNotifications: boolean;
  isGuestMode?: boolean;
  permission: NotificationPermission;
  isSoundEnabled: boolean;
  notificationError: string | null;
  requestPermission: () => Promise<NotificationPermission>;
  clearNotificationError: () => void;
  markAsRead: (id: string) => void;
  markAllAsRead: (role?: UserRole) => void;
  clearRoleNotifications: (role?: UserRole | 'ALL') => void;
  toggleSound: () => void;
}

export interface NotificationBellProps {
  lang: Language;
  role?: UserRole;
  onNavigateTab?: (tab: string, context?: Record<string, unknown>) => void;
  notificationState: NotificationBellStateProps;
}

/**
 * Sovereign Notification Bell Shell (Pure Dumb UI <= 200 lines)
 * [CMD-2026-1117-HEADER-NOTIF-P12-L99-206]
 */
export const NotificationBell: React.FC<NotificationBellProps> = React.memo(({
  lang,
  role = 'SUPPORTER',
  onNavigateTab,
  notificationState,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const labels = useMemo(() => getNotificationCenterLabels(lang), [lang]);
  const {
    roleNotifications,
    filteredRoleNotifications,
    filterMode = 'ALL',
    setFilterMode,
    roleUnreadCount,
    hasOwnedRoleNotifications,
    isGuestMode = false,
    permission,
    isSoundEnabled,
    notificationError,
    requestPermission,
    clearNotificationError,
    markAsRead,
    markAllAsRead,
    clearRoleNotifications,
    toggleSound,
  } = notificationState;
  const roleInfo = useMemo(() => getRoleHeaderInfo(role, isGuestMode), [role, isGuestMode]);
  const visibleNotifications = filteredRoleNotifications ?? roleNotifications;
  const filterOptions = useMemo<{ key: NotificationFilterMode; label: string }[]>(
    () => [
      { key: 'ALL', label: labels.filterAllLabel },
      { key: 'UNREAD', label: labels.filterUnreadLabel },
      { key: 'PUBLIC', label: labels.filterPublicLabel },
      { key: 'SCOPED', label: labels.filterScopedLabel },
    ],
    [labels]
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const formatTime = useCallback(
    (isoString: string) => {
      try {
        return new Date(isoString).toLocaleTimeString(labels.isAr ? 'ar-EG' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
        });
      } catch {
        return '';
      }
    },
    [labels.isAr]
  );

  const canNavigateAction = useCallback(
    (msg: ScopedNotification) => canNavigateNotificationAction(msg, role),
    [role]
  );

  const handleActionClick = useCallback(
    (e: React.MouseEvent, msg: ScopedNotification) => {
      e.stopPropagation();
      if (msg.id) markAsRead(msg.id);
      if (msg.actionTab && canNavigateNotificationAction(msg, role) && onNavigateTab) {
        onNavigateTab(msg.actionTab, buildNotificationNavigationContext(msg));
        setIsOpen(false);
      }
    },
    [markAsRead, onNavigateTab, role]
  );

  const handleMarkRoleRead = useCallback(() => {
    markAllAsRead(role);
  }, [markAllAsRead, role]);

  const handleClearRole = useCallback(() => {
    clearRoleNotifications(role);
  }, [clearRoleNotifications, role]);

  const badgeTitle = labels.isAr
    ? `تنبيهات ${roleInfo.badgeAr}`
    : `Notifications for ${roleInfo.badgeEn}`;

  return (
    <div ref={containerRef} className="relative inline-block text-start">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        title={badgeTitle}
        aria-label={badgeTitle}
        aria-haspopup="true"
        aria-expanded={isOpen}
        className="relative p-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800/80 text-slate-300 hover:text-white transition shadow-md flex items-center justify-center cursor-pointer touch-manipulation focus:outline-none"
      >
        <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
        {roleUnreadCount > 0 && (
          <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-[10px] rounded-full flex items-center justify-center shadow-lg shadow-emerald-950 border border-slate-950 animate-pulse">
            {roleUnreadCount > 99 ? '99+' : roleUnreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          dir={labels.isRtl ? 'rtl' : 'ltr'}
          className="absolute end-0 mt-2 w-[320px] sm:w-[380px] max-w-[92vw] bg-slate-950/98 border border-emerald-500/30 rounded-2xl shadow-2xl z-50 backdrop-blur-2xl overflow-hidden animate-fade-in text-slate-200"
        >
          <div className="p-3.5 border-b border-slate-800/90 bg-slate-900/80 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-500/40 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="text-xs font-black text-white tracking-wide">{labels.title}</h3>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold border ${roleInfo.color}`}>
                    {labels.isAr ? roleInfo.badgeAr : roleInfo.badgeEn}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                  {labels.unreadLabel} {roleUnreadCount}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={toggleSound}
                title={isSoundEnabled ? labels.muteTitle : labels.unmuteTitle}
                aria-label={isSoundEnabled ? labels.muteTitle : labels.unmuteTitle}
                className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                {isSoundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={labels.closeLabel}
                className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {permission !== 'granted' && (
            <div className="p-2.5 bg-emerald-950/60 border-b border-emerald-500/20 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-emerald-200 min-w-0">
                <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">{labels.pushBannerText}</span>
              </div>
              <NotificationManager
                lang={lang}
                permission={permission}
                onRequestPermission={requestPermission}
                notificationError={notificationError}
                onDismissError={clearNotificationError}
              />
            </div>
          )}

          <div className="px-3 py-1.5 bg-slate-900/60 border-b border-slate-800/80 text-[10px] text-slate-400 leading-snug">
            {isGuestMode ? labels.scopeGuestNotice : labels.scopeAccountNotice}
          </div>

          <div className="px-3 py-1.5 bg-slate-900/40 border-b border-slate-800/60 flex items-center justify-between gap-1 text-[10px]">
            <button
              type="button"
              onClick={handleMarkRoleRead}
              disabled={roleUnreadCount === 0}
              className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-emerald-500/40 disabled:opacity-40 text-emerald-400 transition flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="w-3 h-3" />
              <span>{labels.markReadBtn}</span>
            </button>

            {hasOwnedRoleNotifications && (
              <button
                type="button"
                onClick={handleClearRole}
                className="p-1 rounded-lg hover:bg-rose-950/60 text-slate-500 hover:text-rose-400 transition cursor-pointer flex items-center gap-1 text-[10px]"
                title={labels.clearTitle}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{labels.clearBtn}</span>
              </button>
            )}
          </div>

          {setFilterMode && (
            <div className="px-3 py-1.5 bg-slate-950/90 border-b border-slate-800/80 flex items-center gap-1 overflow-x-auto">
              {filterOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setFilterMode(opt.key)}
                  aria-pressed={filterMode === opt.key}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition cursor-pointer shrink-0 ${
                    filterMode === opt.key
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          <NotificationPopoverList
            notifications={visibleNotifications}
            isAr={labels.isAr}
            isRtl={labels.isRtl}
            emptyTitle={labels.emptyTitle}
            emptySubtitle={filterMode !== 'ALL' ? labels.emptyFilteredSubtitle : labels.emptySubtitle}
            defaultActionLabel={labels.defaultActionLabel}
            scopePublicTag={labels.scopePublicTag}
            scopePrivateTag={labels.scopePrivateTag}
            canNavigateAction={canNavigateAction}
            onMarkAsRead={markAsRead}
            onActionClick={handleActionClick}
            formatTime={formatTime}
          />

          <div className="p-2 bg-slate-950 text-center border-t border-slate-800/80">
            <span className="text-[9px] text-slate-500 font-mono">
              NA-SOV-DIRECTIVE-2026-0810-MSG-GATE • Sovereign Message Engine
            </span>
          </div>
        </div>
      )}
    </div>
  );
});

NotificationBell.displayName = 'NotificationBell';
