import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Info,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

import { NotificationManager } from './NotificationManager';
import { useNotifications } from '../hooks/useNotifications';
import { Language, UserRole } from '../types';

interface NotificationBellProps {
  lang: Language;
  role?: UserRole;
  onNavigateTab?: (tab: string) => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = React.memo(({
  lang,
  role = 'SUPPORTER',
  onNavigateTab,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isAr = lang === 'ar';

  const {
    notifications,
    permission,
    isSoundEnabled,
    markAsRead,
    markAllAsRead,
    clearAll,
    clearRoleNotifications,
    toggleSound,
  } = useNotifications();

  // Strict Account-Role Isolation (تخصيص كامل وتام لصاحب الحساب/الدور فقط)
  // لا يرى الداعم سوى تنبيهات إسناده وتنبيهات النظام العامة الموجهة له
  // ولا يرى الناشر سوى تنبيهات قناته وتوثيقها
  // ولا يرى الكفيل سوى تنبيهات كفالته ومسار دلال
  const roleNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (role === 'ADMIN' || role === 'CONTENT_SUPPORTER') return true;
      if (role === 'PUBLISHER') {
        return n.targetRole === 'PUBLISHER' || n.targetRole === 'ALL';
      }
      if (role === 'CELEBRITY') {
        return n.targetRole === 'SPONSOR' || n.targetRole === 'ALL';
      }
      // SUPPORTER / DEFAULT:
      return n.targetRole === 'SUPPORTER' || n.targetRole === 'ALL' || !n.targetRole;
    });
  }, [notifications, role]);

  // Unread count strictly for this account role
  const roleUnreadCount = useMemo(() => {
    return roleNotifications.filter((n) => !n.isRead).length;
  }, [roleNotifications]);

  // Dismiss on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const formatTime = useCallback((isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  }, [isAr]);

  const getTypeBadge = useCallback((type?: string) => {
    switch (type) {
      case 'SUCCESS':
        return <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'WARNING':
        return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'SYSTEM':
        return <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-teal-400 shrink-0" />;
    }
  }, []);

  const handleActionClick = useCallback((e: React.MouseEvent, tab?: string, msgId?: string) => {
    e.stopPropagation();
    if (msgId) markAsRead(msgId);
    if (tab && onNavigateTab) {
      onNavigateTab(tab);
      setIsOpen(false);
    }
  }, [markAsRead, onNavigateTab]);

  const getRoleHeaderInfo = () => {
    if (role === 'PUBLISHER') {
      return {
        badgeAr: 'حساب الناشر وصانع المحتوى',
        badgeEn: 'Publisher Account Portal',
        color: 'border-teal-500/30 text-teal-400 bg-teal-500/10',
      };
    }
    if (role === 'CELEBRITY') {
      return {
        badgeAr: 'حساب الكفيل ومسار دلال',
        badgeEn: 'Sponsor & Dalal Account',
        color: 'border-purple-500/30 text-purple-400 bg-purple-500/10',
      };
    }
    if (role === 'ADMIN' || role === 'CONTENT_SUPPORTER') {
      return {
        badgeAr: 'حساب الإشراف والمتابعة',
        badgeEn: 'Governance Admin Account',
        color: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
      };
    }
    return {
      badgeAr: 'حساب الداعم الإنساني',
      badgeEn: 'Humanitarian Supporter Account',
      color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
    };
  };

  const roleInfo = getRoleHeaderInfo();

  return (
    <div ref={containerRef} className="relative inline-block text-right">
      {/* Sovereign Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        title={isAr ? `تنبيهات ${roleInfo.badgeAr}` : `Notifications for ${roleInfo.badgeEn}`}
        className="relative p-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800/80 text-slate-300 hover:text-white transition shadow-md flex items-center justify-center cursor-pointer touch-manipulation focus:outline-none"
      >
        <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />

        {roleUnreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-[10px] rounded-full flex items-center justify-center shadow-lg shadow-emerald-950 border border-slate-950 animate-pulse">
            {roleUnreadCount > 99 ? '99+' : roleUnreadCount}
          </span>
        )}
      </button>

      {/* Sovereign Message Center Dropdown Popover */}
      {isOpen && (
        <div className="absolute left-0 sm:left-auto right-0 sm:right-0 mt-2 w-[320px] sm:w-[380px] max-w-[92vw] bg-slate-950/98 border border-emerald-500/30 rounded-2xl shadow-2xl z-50 backdrop-blur-2xl overflow-hidden animate-fade-in text-slate-200">
          {/* Dedicated Role Header Bar */}
          <div className="p-3.5 border-b border-slate-800/90 bg-slate-900/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-500/40 flex items-center justify-center">
                <Bell className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs font-black text-white tracking-wide">
                    {isAr ? 'مركز التنبيهات المخصص' : 'Dedicated Notifications'}
                  </h3>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold border ${roleInfo.color}`}>
                    {isAr ? roleInfo.badgeAr : roleInfo.badgeEn}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                  {isAr ? `تنبيهات غير مقروءة لحسابك: ${roleUnreadCount}` : `Unread for your account: ${roleUnreadCount}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleSound}
                title={isAr ? (isSoundEnabled ? 'كتم الصوت' : 'تفعيل الصوت') : (isSoundEnabled ? 'Mute' : 'Unmute')}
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
                className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Push Permission Banner if not granted */}
          {permission !== 'granted' && (
            <div className="p-2.5 bg-emerald-950/60 border-b border-emerald-500/20 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-emerald-200 min-w-0">
                <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">
                  {isAr ? 'تفعيل إشعارات PWA / iOS' : 'Enable PWA/iOS Push'}
                </span>
              </div>
              <NotificationManager lang={lang} />
            </div>
          )}

          {/* Action Toolbar */}
          <div className="px-3 py-1.5 bg-slate-900/40 border-b border-slate-800/60 flex items-center justify-between gap-1 text-[10px]">
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={roleUnreadCount === 0}
              className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-emerald-500/40 disabled:opacity-40 text-emerald-400 transition flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="w-3 h-3" />
              <span>{isAr ? 'تحديد تنبيهاتي كمقروءة' : 'Mark my read'}</span>
            </button>

            {roleNotifications.length > 0 && (
              <button
                type="button"
                onClick={() => clearRoleNotifications(role)}
                className="p-1 rounded-lg hover:bg-rose-950/60 text-slate-500 hover:text-rose-400 transition cursor-pointer flex items-center gap-1 text-[10px]"
                title={isAr ? 'مسح تنبيهات هذا الحساب' : 'Clear account notifications'}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'مسح تنبيهاتي' : 'Clear my'}</span>
              </button>
            )}
          </div>

          {/* Messages Scroll Area - Strictly Isolated for the Active Role Account */}
          <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-800/50">
            {roleNotifications.length === 0 ? (
              <div className="p-8 text-center text-slate-500 space-y-2">
                <BellOff className="w-8 h-8 mx-auto text-slate-600 opacity-60" />
                <p className="text-xs font-medium">
                  {isAr ? 'لا توجد تنبيهات جديدة خاصة بهذا الحساب حالياً' : 'No new notifications for this account'}
                </p>
                <p className="text-[10px] text-slate-600">
                  {isAr ? 'التنبيهات تصل تلقائياً فور تسجيل أي نشاط أو تحديث يخصك' : 'Updates arrive automatically when relevant actions occur'}
                </p>
              </div>
            ) : (
              roleNotifications.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => markAsRead(msg.id)}
                  className={`p-3 transition cursor-pointer flex items-start gap-2.5 ${
                    msg.isRead
                      ? 'bg-slate-950/60 hover:bg-slate-900/40 opacity-75'
                      : 'bg-emerald-950/20 hover:bg-emerald-950/40 border-r-2 border-emerald-400'
                  }`}
                >
                  <div className="mt-0.5">{getTypeBadge(msg.type)}</div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h4 className={`text-xs font-bold truncate ${msg.isRead ? 'text-slate-300' : 'text-white'}`}>
                          {msg.title}
                        </h4>
                      </div>
                      <span className="text-[9px] text-slate-500 font-mono shrink-0">
                        {formatTime(msg.timestamp)}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                      {msg.body}
                    </p>

                    {/* Actionable Deep Link if configured */}
                    {msg.actionTab && onNavigateTab && (
                      <div className="pt-1 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={(e) => handleActionClick(e, msg.actionTab, msg.id)}
                          className="px-2 py-0.5 rounded-md bg-slate-900 hover:bg-emerald-950/60 border border-slate-800 hover:border-emerald-500/40 text-[10px] font-bold text-emerald-300 transition flex items-center gap-1 cursor-pointer"
                        >
                          <span>{isAr ? (msg.actionLabelAr || 'الانتقال') : (msg.actionLabelEn || 'Open')}</span>
                          {isAr ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Sovereign Footer */}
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
